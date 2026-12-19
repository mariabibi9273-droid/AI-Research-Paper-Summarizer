const dns = require('dns').promises;
const net = require('net');
const { extractPdf } = require('./pdfText');
const {
  getWorkByDoi,
  abstractFromInvertedIndex,
  pickPdfUrl,
  extractAuthors,
  extractDoi,
} = require('./openAlex');

const DEFAULT_MAX_BYTES = 25 * 1024 * 1024;
const DEFAULT_TIMEOUT_MS = 25000;
const MAX_REDIRECTS = 3;

const DOI_PATTERN = /^10\.\d{4,9}\/[-._;()/:a-z0-9]+$/i;
const ARXIV_ID_PATTERN = /^(\d{4}\.\d{4,5})(v\d+)?$|^([a-z-]+(?:\.[a-z]{2})?\/\d{7})(v\d+)?$/i;

class ImportError extends Error {
  constructor(message, status = 400) {
    super(message);
    this.name = 'ImportError';
    this.status = status;
  }
}

/** Accepts a bare DOI, "doi:10..." or a https://doi.org/... URL. Returns lowercase DOI or null. */
function normalizeDoi(raw) {
  if (typeof raw !== 'string') return null;
  let value = raw.trim();
  if (!value) return null;

  value = value.replace(/^doi\s*:\s*/i, '');
  const urlMatch = value.match(/^https?:\/\/(?:dx\.)?doi\.org\/(.+)$/i);
  if (urlMatch) value = urlMatch[1];
  try {
    value = decodeURIComponent(value);
  } catch {
    // keep the raw value
  }
  value = value
    .split(/[?#]/)[0]
    .replace(/[.,;:)\]}]+$/g, '')
    .trim();
  return DOI_PATTERN.test(value) ? value.toLowerCase() : null;
}

/** Converts arXiv abs/pdf links to a direct PDF URL. Returns null for non-arXiv links. */
function arxivPdfUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host !== 'arxiv.org' && host !== 'www.arxiv.org' && !host.endsWith('.arxiv.org')) {
    return null;
  }
  const match = url.pathname.match(/^\/(?:abs|pdf)\/(.+)$/i);
  if (!match) return null;

  const id = match[1].replace(/\.pdf$/i, '').replace(/\/+$/, '');
  if (!ARXIV_ID_PATTERN.test(id)) return null;
  return `https://arxiv.org/pdf/${id}`;
}

function arxivDoiFromUrl(raw) {
  let url;
  try {
    url = new URL(raw);
  } catch {
    return null;
  }
  const host = url.hostname.toLowerCase();
  if (host !== 'arxiv.org' && host !== 'www.arxiv.org' && !host.endsWith('.arxiv.org')) {
    return null;
  }
  const match = url.pathname.match(/^\/(?:abs|pdf)\/(\d{4}\.\d{4,5})(?:v\d+)?(?:\.pdf)?$/i);
  return match ? `10.48550/arxiv.${match[1]}` : null;
}

function isPrivateAddress(address) {
  if (!address) return true;
  const ip = String(address).toLowerCase();

  if (net.isIPv4(ip)) {
    const [a, b, c] = ip.split('.').map(Number);
    if (a === 0 || a === 10 || a === 127) return true;
    if (a === 169 && b === 254) return true;
    if (a === 172 && b >= 16 && b <= 31) return true;
    if (a === 192 && b === 168) return true;
    if (a === 100 && b >= 64 && b <= 127) return true;
    if (a === 192 && b === 0 && c === 0) return true;
    if (a === 198 && (b === 18 || b === 19)) return true;
    if (a >= 224) return true;
    return false;
  }

  if (net.isIPv6(ip)) {
    const mapped = ip.match(/^::ffff:(\d+\.\d+\.\d+\.\d+)$/);
    if (mapped) return isPrivateAddress(mapped[1]);
    return (
      ip === '::' ||
      ip === '::1' ||
      ip.startsWith('fc') ||
      ip.startsWith('fd') ||
      ip.startsWith('fe8') ||
      ip.startsWith('fe9') ||
      ip.startsWith('fea') ||
      ip.startsWith('feb')
    );
  }

  return true;
}

/**
 * Validates that a URL is http(s) and resolves to a public address.
 * Blocks localhost/private networks so users cannot make the server fetch internal resources.
 */
async function assertPublicUrl(raw) {
  let url;
  try {
    url = new URL(String(raw));
  } catch {
    throw new ImportError('Please enter a valid http or https link.', 400);
  }
  if (url.protocol !== 'http:' && url.protocol !== 'https:') {
    throw new ImportError('Only http and https links are supported.', 400);
  }
  if (url.username || url.password) {
    throw new ImportError('Links with embedded credentials are not allowed.', 400);
  }

  const host = url.hostname.replace(/^\[|\]$/g, '');
  if (!host) throw new ImportError('Please enter a valid link.', 400);

  if (net.isIP(host)) {
    if (isPrivateAddress(host)) {
      throw new ImportError('This link points to a private or local address, which is not allowed.', 400);
    }
    return url;
  }

  let addresses;
  try {
    addresses = await dns.lookup(host, { all: true });
  } catch {
    throw new ImportError('Could not resolve this link. Please check the URL.', 400);
  }
  if (!addresses.length || addresses.some((entry) => isPrivateAddress(entry.address))) {
    throw new ImportError('This link points to a private or local address, which is not allowed.', 400);
  }
  return url;
}

async function downloadPdf(rawUrl) {
  let url = await assertPublicUrl(rawUrl);
  const maxBytes = Number(process.env.IMPORT_MAX_BYTES) || DEFAULT_MAX_BYTES;
  const timeoutMs = Number(process.env.IMPORT_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  for (let hop = 0; hop <= MAX_REDIRECTS; hop += 1) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    if (typeof timer.unref === 'function') timer.unref();

    let response;
    try {
      response = await fetch(url.toString(), {
        redirect: 'manual',
        signal: controller.signal,
        headers: {
          Accept: 'application/pdf,application/octet-stream;q=0.9,*/*;q=0.5',
          'User-Agent': 'LitLensAI/1.0 (paper-import)',
        },
      });
    } catch (err) {
      if (err?.name === 'AbortError') {
        throw new ImportError('The download timed out. Please try again.', 504);
      }
      throw new ImportError('Could not download the PDF from that link.', 502);
    } finally {
      clearTimeout(timer);
    }

    if ([301, 302, 303, 307, 308].includes(response.status)) {
      const location = response.headers.get('location');
      if (!location) throw new ImportError('The link redirected without a destination.', 502);
      url = await assertPublicUrl(new URL(location, url.toString()).toString());
      continue;
    }

    if (!response.ok) {
      throw new ImportError(`Could not download the PDF (status ${response.status}).`, 502);
    }

    const contentLength = Number(response.headers.get('content-length'));
    if (Number.isFinite(contentLength) && contentLength > maxBytes) {
      throw new ImportError('That PDF is too large to import.', 413);
    }

    const contentType = (response.headers.get('content-type') || '').toLowerCase();
    const looksLikePdf = contentType.includes('pdf') || /\.pdf$/i.test(url.pathname);
    if (!looksLikePdf) {
      throw new ImportError('That link is not a PDF. Paste a direct PDF or arXiv link.', 415);
    }

    let buffer;
    try {
      buffer = Buffer.from(await response.arrayBuffer());
    } catch {
      throw new ImportError('Could not finish downloading the PDF.', 502);
    }
    if (buffer.length > maxBytes) {
      throw new ImportError('That PDF is too large to import.', 413);
    }
    if (buffer.subarray(0, 5).toString('latin1') !== '%PDF-') {
      throw new ImportError('The downloaded file is not a valid PDF.', 415);
    }
    return { buffer, finalUrl: url.toString() };
  }

  throw new ImportError('Too many redirects while downloading the PDF.', 502);
}

const cleanText = (value, max = 300) => {
  if (value == null) return null;
  const text = String(value).replace(/\u0000/g, '').trim();
  return text ? text.slice(0, max) : null;
};

function metadataFromWork(work) {
  const rawDoi = typeof work?.doi === 'string' ? work.doi : null;
  return {
    title:
      typeof work?.title === 'string' && work.title.trim() ? work.title.trim().slice(0, 300) : 'Untitled',
    authors: extractAuthors(work) || null,
    year: work?.publication_year != null ? String(work.publication_year) : null,
    venue: work?.primary_location?.source?.display_name || null,
    doi: rawDoi ? rawDoi.replace(/^https?:\/\/(?:dx\.)?doi\.org\//i, '').toLowerCase() : null,
  };
}

function titleFromUrl(finalUrl) {
  try {
    const name = decodeURIComponent(new URL(finalUrl).pathname.split('/').filter(Boolean).pop() || '');
    const base = name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();
    return base ? base.slice(0, 200) : 'Untitled';
  } catch {
    return 'Untitled';
  }
}

async function parsePdfOrThrow(buffer) {
  try {
    return await extractPdf(buffer);
  } catch {
    throw new ImportError('Could not read that PDF. The file may be corrupt or password-protected.', 422);
  }
}

async function importByDoi(rawDoi) {
  const doi = normalizeDoi(rawDoi);
  if (!doi) {
    throw new ImportError(
      'That does not look like a valid DOI. Example: 10.48550/arXiv.1706.03762',
      400
    );
  }

  let work;
  try {
    work = await getWorkByDoi(doi);
  } catch (err) {
    if (err?.status === 404) throw new ImportError('This DOI was not found on OpenAlex.', 404);
    if (err?.status === 504) throw new ImportError('OpenAlex timed out. Please try again.', 504);
    throw new ImportError('Could not reach OpenAlex to look up this DOI.', 502);
  }

  const meta = metadataFromWork(work);
  let text = abstractFromInvertedIndex(work.abstract_inverted_index);
  let pdfBuffer = null;
  let usedAbstract = true;
  const pdfUrl = pickPdfUrl(work);

  if (pdfUrl) {
    try {
      const download = await downloadPdf(pdfUrl);
      const parsed = await parsePdfOrThrow(download.buffer);
      if (parsed.text && parsed.text.length >= 200) {
        text = parsed.text;
        pdfBuffer = download.buffer;
        usedAbstract = false;
      }
    } catch {
      // Fall back to the abstract below when the PDF host is unavailable or blocked.
    }
  }

  if (!text || text.length < 80) {
    throw new ImportError(
      'No open-access PDF or abstract was found for this DOI. Please upload the PDF file instead.',
      422
    );
  }

  return { ...meta, doi: meta.doi || doi, text, pdfBuffer, usedAbstract, pdfUrl };
}

async function importByUrl(rawUrl) {
  let value = String(rawUrl || '').trim();
  if (!value) throw new ImportError('Please enter a PDF or arXiv link.', 400);
  if (!/^https?:\/\//i.test(value)) value = `https://${value}`;

  // A doi.org link is just a DOI in disguise.
  const doi = normalizeDoi(value);
  if (doi) return importByDoi(doi);

  const arxivDoi = arxivDoiFromUrl(value);
  const pdfUrl = arxivPdfUrl(value) || value;
  const download = await downloadPdf(pdfUrl);
  const parsed = await parsePdfOrThrow(download.buffer);

  if (!parsed.text || parsed.text.length < 80) {
    throw new ImportError(
      'Could not extract text from that PDF. Scanned or image-only PDFs are not supported.',
      422
    );
  }

  const infoDict = parsed.info?.info || {};
  const dateNode = typeof parsed.info?.getDateNode === 'function' ? parsed.info.getDateNode() : {};
  const createdYear = dateNode?.CreationDate ? String(dateNode.CreationDate.getFullYear()) : null;

  let meta = {
    title: cleanText(infoDict.Title) || titleFromUrl(download.finalUrl),
    authors: cleanText(infoDict.Author),
    year: createdYear,
    venue: null,
    doi: extractDoi(parsed.text),
  };

  // Best-effort metadata upgrade from OpenAlex (never fails the import).
  const lookupDoi = arxivDoi || meta.doi;
  if (lookupDoi) {
    try {
      const work = await getWorkByDoi(lookupDoi);
      const fromWork = metadataFromWork(work);
      meta = {
        ...meta,
        ...fromWork,
        doi: fromWork.doi || lookupDoi,
        title: fromWork.title !== 'Untitled' ? fromWork.title : meta.title,
      };
    } catch {
      // keep PDF-derived metadata
    }
  }

  return { ...meta, text: parsed.text, pdfBuffer: download.buffer, usedAbstract: false, pdfUrl: download.finalUrl };
}

async function importPaper({ doi = null, url = null } = {}) {
  if (doi) return importByDoi(doi);
  if (url) return importByUrl(url);
  throw new ImportError('Provide either a DOI or a PDF/arXiv URL.', 400);
}

module.exports = {
  importPaper,
  normalizeDoi,
  arxivPdfUrl,
  arxivDoiFromUrl,
  isPrivateAddress,
  assertPublicUrl,
  ImportError,
};
