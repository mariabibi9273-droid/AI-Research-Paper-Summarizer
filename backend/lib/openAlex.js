const WORK_SELECT =
  'id,doi,title,publication_year,cited_by_count,referenced_works,authorships,primary_location,type';

// Extra fields used when importing a paper by DOI (metadata + open-access PDF + abstract).
const IMPORT_SELECT =
  'id,doi,title,publication_year,cited_by_count,authorships,primary_location,best_oa_location,locations,open_access,abstract_inverted_index,type';

const DEFAULT_TIMEOUT_MS = 10000;

const TITLE_STOPWORDS = new Set(
  `a an the of for in on and to with using via from by is are as at into across through towards toward under over between among
   this that these those its their our we you all be can not novel new study paper research`
    .split(/\s+/)
    .filter(Boolean)
);

class OpenAlexError extends Error {
  constructor(message, status = 502) {
    super(message);
    this.name = 'OpenAlexError';
    this.status = status;
  }
}

function getBaseUrl() {
  return (process.env.OPENALEX_API_URL || 'https://api.openalex.org').replace(/\/+$/, '');
}

function buildUrl(pathname, params = {}) {
  const url = new URL(pathname, `${getBaseUrl()}/`);
  for (const [key, value] of Object.entries(params)) {
    if (value != null && value !== '') url.searchParams.set(key, String(value));
  }
  const mailto = (process.env.OPENALEX_MAILTO || '').trim();
  if (mailto) url.searchParams.set('mailto', mailto);
  return url;
}

async function fetchOpenAlex(pathname, params = {}) {
  const url = buildUrl(pathname, params);
  const timeoutMs = Number(process.env.OPENALEX_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  if (typeof timer.unref === 'function') timer.unref();

  let response;
  try {
    const mailto = (process.env.OPENALEX_MAILTO || '').trim();
    response = await fetch(url.toString(), {
      headers: {
        Accept: 'application/json',
        'User-Agent': mailto ? `LitLensAI (mailto:${mailto})` : 'LitLensAI/1.0',
      },
      signal: controller.signal,
    });
  } catch (err) {
    if (err?.name === 'AbortError') {
      throw new OpenAlexError('OpenAlex timed out. Please try again.', 504);
    }
    throw new OpenAlexError('Could not reach OpenAlex right now. Please try again.', 502);
  } finally {
    clearTimeout(timer);
  }

  if (response.status === 404) {
    throw new OpenAlexError('No matching work found on OpenAlex.', 404);
  }
  if (!response.ok) {
    throw new OpenAlexError(`OpenAlex request failed (status ${response.status}).`, 502);
  }

  try {
    const data = await response.json();
    if (!data || typeof data !== 'object') {
      throw new Error('Invalid OpenAlex response');
    }
    return data;
  } catch {
    throw new OpenAlexError('OpenAlex returned an invalid response. Please try again.', 502);
  }
}

function shortId(value) {
  if (typeof value !== 'string' || !value.trim()) return '';
  const trimmed = value.trim();
  if (/^[A-Z]\d+$/.test(trimmed)) return trimmed;
  const parts = trimmed.split('/').filter(Boolean);
  return parts[parts.length - 1] || '';
}

function openAlexUrl(id) {
  if (typeof id === 'string' && /^https?:\/\//i.test(id)) return id;
  return id ? `https://openalex.org/${id}` : null;
}

function extractAuthors(work) {
  const names = Array.isArray(work?.authorships)
    ? work.authorships.map((entry) => entry?.author?.display_name).filter(Boolean)
    : [];
  if (!names.length) return '';
  const shown = names.slice(0, 3).join(', ');
  return names.length > 3 ? `${shown} et al.` : shown;
}

function toWorkSummary(work) {
  const id = shortId(work?.id);
  const doi = typeof work?.doi === 'string' ? work.doi : null;
  return {
    id,
    openAlexUrl: openAlexUrl(work?.id),
    title: typeof work?.title === 'string' && work.title.trim() ? work.title.trim() : 'Untitled',
    authors: extractAuthors(work),
    year: work?.publication_year != null ? String(work.publication_year) : null,
    venue: work?.primary_location?.source?.display_name || null,
    doi,
    url: work?.primary_location?.landing_page_url || doi || openAlexUrl(work?.id),
    citedByCount:
      Number.isFinite(work?.cited_by_count) && work.cited_by_count >= 0 ? work.cited_by_count : 0,
    type: work?.type || null,
  };
}

function titleTokens(value) {
  const tokens = String(value || '')
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
    .split(/\s+/)
    .filter((token) => token && !TITLE_STOPWORDS.has(token));

  return tokens.map((token) => {
    if (token.length > 4 && /ies$/.test(token)) return `${token.slice(0, -3)}y`;
    if (token.length > 4 && /s$/.test(token) && !/(ss|us|is)$/.test(token)) {
      return token.slice(0, -1);
    }
    return token;
  });
}

function normalizedTitle(value) {
  return titleTokens(value).join(' ');
}

/**
 * 0..1 title match score. Exact normalized titles score 1; F1 of token overlap
 * otherwise. Used to reject loose OpenAlex search results that are only similar.
 */
function titleSimilarity(left, right) {
  const a = normalizedTitle(left);
  const b = normalizedTitle(right);
  if (!a || !b) return 0;
  if (a === b) return 1;

  const tokensA = new Set(a.split(' '));
  const tokensB = new Set(b.split(' '));
  let common = 0;
  for (const token of tokensA) {
    if (tokensB.has(token)) common += 1;
  }
  if (!common) return 0;
  return (2 * common) / (tokensA.size + tokensB.size);
}

function extractDoi(text) {
  const match = String(text || '')
    .slice(0, 6000)
    .match(/\b10\.\d{4,9}\/[-._;()/:A-Za-z0-9]+/i);
  if (!match) return null;
  const cleaned = match[0].replace(/[.,;:)\]}]+$/g, '');
  return cleaned.length > 7 ? cleaned : null;
}

function selectBestMatch(title, results) {
  let best = null;
  let bestScore = 0;
  for (const work of results) {
    if (!work || typeof work.title !== 'string') continue;
    const score = titleSimilarity(title, work.title);
    if (score > bestScore) {
      best = work;
      bestScore = score;
    }
  }
  return { best, bestScore };
}

async function getWorkByDoi(doi) {
  return fetchOpenAlex(`/works/https://doi.org/${doi}`, { select: IMPORT_SELECT });
}

/**
 * OpenAlex stores abstracts as an inverted index ({ word: [positions...] }).
 * Rebuild readable text from it for abstract-only imports.
 */
function abstractFromInvertedIndex(index) {
  if (!index || typeof index !== 'object') return '';
  const words = [];
  for (const [word, positions] of Object.entries(index)) {
    if (!Array.isArray(positions)) continue;
    for (const position of positions) {
      if (Number.isInteger(position) && position >= 0) words[position] = word;
    }
  }
  return words
    .filter((word) => typeof word === 'string')
    .join(' ')
    .replace(/\s+/g, ' ')
    .trim();
}

/** Picks the most reliable open-access PDF link from an OpenAlex work. */
function pickPdfUrl(work) {
  const candidates = [];
  if (work?.best_oa_location?.pdf_url) candidates.push(work.best_oa_location.pdf_url);
  if (Array.isArray(work?.locations)) {
    for (const location of work.locations) {
      if (location?.pdf_url) candidates.push(location.pdf_url);
    }
  }
  // oa_url is sometimes a landing page, so only use it when no direct PDF URL exists.
  if (work?.open_access?.oa_url) candidates.push(work.open_access.oa_url);
  return (
    candidates.find((value) => typeof value === 'string' && /^https?:\/\//i.test(value)) || null
  );
}

async function findWorkByPaper(paper) {
  const doi = paper?.doi || extractDoi(paper?.text);
  if (doi) {
    try {
      const work = await fetchOpenAlex(`/works/https://doi.org/${doi}`, {
        select: WORK_SELECT,
      });
      if (work?.id) return { work, match: 'doi', suggestions: [] };
    } catch (err) {
      if (err.status !== 404) throw err;
    }
  }

  const title = String(paper?.title || '').trim();
  if (!title) return { work: null, match: null, suggestions: [] };

  const data = await fetchOpenAlex('/works', {
    search: title,
    'per-page': 5,
    select: WORK_SELECT,
  });
  const results = Array.isArray(data?.results) ? data.results : [];
  const suggestions = results.slice(0, 3).map(toWorkSummary);
  const { best, bestScore } = selectBestMatch(title, results);

  // Strict match: a loosely similar paper title (e.g. a different disease or dataset)
  // must not show the wrong citation graph. Near misses become suggestions instead.
  if (best && bestScore >= 0.999) {
    return { work: best, match: 'title', suggestions: [] };
  }
  return { work: null, match: null, suggestions };
}

/**
 * Looks up a paper on OpenAlex (by DOI in the PDF text, else exact-ish title match)
 * and returns its references and top citing works.
 */
async function getCitationNetwork(paper, { limit = 6 } = {}) {
  const safeLimit = Math.min(10, Math.max(1, Number.isInteger(limit) ? limit : 6));
  const lookup = await findWorkByPaper(paper);

  if (!lookup.work) {
    return {
      found: false,
      source: 'openalex',
      match: null,
      message:
        'This paper title was not confidently matched on OpenAlex. Only papers indexed there can show a citation network.',
      work: null,
      citedByCount: 0,
      referencedCount: 0,
      references: [],
      citedBy: [],
      suggestions: lookup.suggestions || [],
    };
  }

  const work = lookup.work;
  const workId = shortId(work.id);
  const referenceIds = [
    ...new Set(
      (Array.isArray(work.referenced_works) ? work.referenced_works : [])
        .map(shortId)
        .filter((id) => /^W\d+$/.test(id))
    ),
  ];

  const refSample = referenceIds.slice(0, safeLimit);
  const [refData, citingData] = await Promise.all([
    refSample.length
      ? fetchOpenAlex('/works', {
          filter: `openalex_id:${refSample.join('|')}`,
          'per-page': refSample.length,
          select: WORK_SELECT,
        })
      : Promise.resolve({ results: [] }),
    fetchOpenAlex('/works', {
      filter: `cites:${workId}`,
      sort: 'cited_by_count:desc',
      'per-page': safeLimit,
      select: WORK_SELECT,
    }),
  ]);

  const byCitations = (a, b) =>
    b.citedByCount - a.citedByCount || a.title.localeCompare(b.title);

  const references = (Array.isArray(refData?.results) ? refData.results : [])
    .map(toWorkSummary)
    .sort(byCitations)
    .slice(0, safeLimit);
  const citedBy = (Array.isArray(citingData?.results) ? citingData.results : [])
    .map(toWorkSummary)
    .sort(byCitations)
    .slice(0, safeLimit);

  return {
    found: true,
    source: 'openalex',
    match: lookup.match,
    message: null,
    work: toWorkSummary(work),
    citedByCount: toWorkSummary(work).citedByCount,
    referencedCount: referenceIds.length,
    references,
    citedBy,
    suggestions: [],
  };
}

// Re-export helper for tests/route error handling.
module.exports = {
  getCitationNetwork,
  getWorkByDoi,
  abstractFromInvertedIndex,
  pickPdfUrl,
  extractAuthors,
  titleSimilarity,
  extractDoi,
  toWorkSummary,
  shortId,
  OpenAlexError,
};
