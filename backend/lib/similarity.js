const { normalizeText } = require('./summarizer');

const MAX_TEXT_CHARS = 40000;

const STOPWORDS = new Set(
  `a about above after again against all am an and any are as at be because been before being below between both but by
   can could did do does doing down during each few for from further had has have having he her here hers herself him himself
   his how i if in into is it its itself just me more most my myself no nor not now of off on once only or other our ours
   ourselves out over own same she should so some such than that the their theirs them themselves then there these they
   this those through to too under until up very was we were what when where which while who whom why will with would you
   your yours yourself yourselves also may many using used use uses based study studies paper papers research results result
   show shows shown propose proposed present presents provide provides new novel approach approaches method methods
   however thus therefore although though among within without across via per toward towards into onto`
    .split(/\s+/)
    .filter(Boolean)
);

/**
 * Lowercase words with light plural normalization so "networks"/"network" match.
 * Keeps domain words (model, data, learning, clinical, etc.) which carry meaning.
 */
function tokenize(text) {
  const words = normalizeText(text).toLowerCase().match(/[a-z][a-z'-]{2,}/g) || [];
  const tokens = [];
  for (const raw of words) {
    if (STOPWORDS.has(raw)) continue;
    let word = raw.replace(/^['-]+|['-]+$/g, '');
    if (!word || STOPWORDS.has(word)) continue;
    if (word.length > 4 && /ies$/.test(word)) word = `${word.slice(0, -3)}y`;
    else if (
      word.length > 4 &&
      /s$/.test(word) &&
      !/(ss|us|is|ous)$/.test(word)
    ) {
      word = word.slice(0, -1);
    }
    if (word.length >= 3) tokens.push(word);
  }
  return tokens;
}

/** Title is weighted 3x so topically named papers rank sensibly. */
function documentTokens(paper) {
  const title = tokenize(paper?.title || '');
  const body = tokenize(String(paper?.text || '').slice(0, MAX_TEXT_CHARS));
  return [...title, ...title, ...title, ...body];
}

function buildCorpus(papers) {
  const list = papers.filter(Boolean);
  const raw = new Map();
  const df = new Map();

  for (const paper of list) {
    const tokens = documentTokens(paper);
    const counts = new Map();
    for (const token of tokens) counts.set(token, (counts.get(token) || 0) + 1);
    raw.set(paper.id, { counts, length: tokens.length });
    for (const term of counts.keys()) df.set(term, (df.get(term) || 0) + 1);
  }

  const total = list.length || 1;
  const idf = new Map();
  for (const [term, freq] of df) {
    idf.set(term, Math.log((total + 1) / (freq + 1)) + 1);
  }

  const vectors = new Map();
  for (const [id, doc] of raw) {
    const vector = new Map();
    for (const [term, count] of doc.counts) {
      vector.set(term, count * (idf.get(term) || 1));
    }
    vectors.set(id, vector);
  }

  return { raw, idf, vectors, total };
}

function cosine(vectorA, vectorB) {
  if (!vectorA || !vectorB || !vectorA.size || !vectorB.size) return 0;
  const [small, large] = vectorA.size <= vectorB.size ? [vectorA, vectorB] : [vectorB, vectorA];
  let dot = 0;
  for (const [term, weight] of small) {
    const other = large.get(term);
    if (other) dot += weight * other;
  }
  let normA = 0;
  let normB = 0;
  for (const weight of vectorA.values()) normA += weight * weight;
  for (const weight of vectorB.values()) normB += weight * weight;
  if (!normA || !normB) return 0;
  return Math.min(1, Math.max(0, dot / Math.sqrt(normA * normB)));
}

function sharedKeywords(corpus, idA, idB, limit = 4) {
  const countsA = corpus.raw.get(idA)?.counts;
  const countsB = corpus.raw.get(idB)?.counts;
  if (!countsA || !countsB) return [];
  const shared = [];
  for (const [term, countA] of countsA) {
    const countB = countsB.get(term);
    if (!countB) continue;
    const idf = corpus.idf.get(term) || 1;
    shared.push({ term, weight: Math.min(countA, countB) * idf });
  }
  return shared
    .sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term))
    .slice(0, limit)
    .map((item) => item.term);
}

function distinctiveTerms(corpus, id, otherId, limit = 3) {
  const own = corpus.raw.get(id)?.counts;
  const other = corpus.raw.get(otherId)?.counts;
  if (!own || !other) return [];
  const terms = [];
  for (const [term, count] of own) {
    if (other.has(term)) continue;
    terms.push({ term, weight: count * (corpus.idf.get(term) || 1) });
  }
  return terms
    .sort((a, b) => b.weight - a.weight || a.term.localeCompare(b.term))
    .slice(0, limit)
    .map((item) => item.term);
}

/** Cosine similarity between two papers scaled to 0-100. */
function similarityScore(paperA, paperB) {
  const corpus = buildCorpus([paperA, paperB]);
  const vecA = corpus.vectors.get(paperA.id);
  const vecB = corpus.vectors.get(paperB.id);
  return Math.round(cosine(vecA, vecB) * 100);
}

/**
 * Ranks the user's other papers by TF-IDF cosine similarity to the target.
 * Returns [{ paper, score, sharedKeywords }] sorted best-first (zero scores dropped).
 */
function rankRelated(target, papers, limit = 5) {
  const corpus = buildCorpus([target, ...papers.filter((paper) => paper.id !== target.id)]);
  const targetVector = corpus.vectors.get(target.id);
  const results = [];

  for (const paper of papers) {
    if (paper.id === target.id) continue;
    const vector = corpus.vectors.get(paper.id);
    const score = Math.round(cosine(targetVector, vector) * 100);
    if (score <= 0) continue;
    results.push({
      paper,
      score,
      sharedKeywords: sharedKeywords(corpus, target.id, paper.id, 4),
    });
  }

  return results
    .sort(
      (a, b) =>
        b.score - a.score ||
        String(a.paper.title || '').localeCompare(String(b.paper.title || ''))
    )
    .slice(0, limit);
}

const CATEGORY_PATTERNS = {
  methodology:
    /\b(propos\w*|method\w*|approach\w*|train\w*|architect\w*|algorithm\w*|framework\w*|technique\w*|network\w*|classifier\w*|regression|learning|model\w*|combin\w*|design\w*)\b/i,
  dataset:
    /\b(dataset\w*|records?|patients?|images?|samples?|cohort\w*|participants?|hospitals?|clinics?|benchmark\w*|corpus|survey\w*|collected|training data|test set|evaluation set)\b/i,
  results:
    /\b(result\w*|achiev\w*|accuracy|auc|f1|recall|precision|outperform\w*|demonstrat\w*|our (best )?model|we (find|found|observe|show)|evaluation show\w*|experiment\w* show)\b/i,
  limitations:
    /\b(limitation\w*|future work|however|challeng\w*|constrain\w*|lack\w*|limited|small|single|missing|remain\w*|open problem\w*|not address\w*|cannot|fail\w*)\b/i,
};

function splitSentences(text) {
  return normalizeText(text)
    .replace(/\n+/g, ' ')
    .split(/(?<=[.!?])\s+(?=[A-Z0-9("'])/)
    .map((sentence) => sentence.replace(/\s+/g, ' ').trim())
    .filter((sentence) => sentence.length >= 24);
}

function shortenSentence(sentence, max = 240) {
  const clean = sentence.replace(/\s+/g, ' ').trim();
  return clean.length > max ? `${clean.slice(0, max - 1).trim()}…` : clean;
}

const shortTitle = (title) =>
  String(title || 'Untitled').length > 44
    ? `${String(title).slice(0, 44).trim()}…`
    : String(title || 'Untitled');

/**
 * Drops the title/authors/front-matter that PDF extraction often glues to the
 * abstract, so comparison rows describe the paper rather than its header.
 */
function paperBody(paper) {
  const text = normalizeText(paper?.text || '');
  const abstract = /\babstract\b[:\s-]*/i.exec(text.slice(0, 4000));
  const body = abstract ? text.slice(abstract.index + abstract[0].length) : text;
  const prefixes = [paper?.title, paper?.authors]
    .map((value) => normalizeText(value || '').toLowerCase())
    .filter(Boolean);

  return body
    .split(/(?<=[.!?])\s+(?=[A-Z0-9("'])/)
    .map((raw) => {
      let sentence = raw.replace(/\s+/g, ' ').trim();
      let changed = true;
      while (changed) {
        changed = false;
        for (const prefix of prefixes) {
          if (sentence.toLowerCase().startsWith(prefix)) {
            sentence = sentence
              .slice(prefix.length)
              .replace(/^[\s,;:.–-]+/, '')
              .trim();
            changed = true;
          }
        }
      }
      return sentence;
    })
    .filter(
      (sentence) =>
        sentence.length >= 24 &&
        !/^(department|university|institute|submitted (to|by)|course|lab)\b/i.test(sentence)
    );
}

/** Picks one or two representative sentences for each comparison row. */
function extractPaperFields(paper) {
  const sentences = paperBody(paper);

  const pick = (pattern, maxCount) => {
    const picked = [];
    for (const sentence of sentences) {
      if (picked.length >= maxCount) break;
      if (pattern.test(sentence) && !picked.includes(sentence)) picked.push(sentence);
    }
    if (!picked.length) return 'Not clearly stated in the paper.';
    return shortenSentence(picked.join(' '), 280);
  };

  return {
    methodology: pick(CATEGORY_PATTERNS.methodology, 1),
    dataset: pick(CATEGORY_PATTERNS.dataset, 1),
    results: pick(CATEGORY_PATTERNS.results, 2),
    limitations: pick(CATEGORY_PATTERNS.limitations, 1),
  };
}

/** Offline comparison built from TF-IDF similarity + extractive sentences. */
function offlineCompare(paperA, paperB) {
  const corpus = buildCorpus([paperA, paperB]);
  const similarity = Math.round(
    cosine(corpus.vectors.get(paperA.id), corpus.vectors.get(paperB.id)) * 100
  );
  const commonThemes = sharedKeywords(corpus, paperA.id, paperB.id, 5);
  const fieldsA = extractPaperFields(paperA);
  const fieldsB = extractPaperFields(paperB);

  const comparison = {};
  for (const field of ['methodology', 'dataset', 'results', 'limitations']) {
    comparison[field] = { paper1: fieldsA[field], paper2: fieldsB[field] };
  }

  const differences = [];
  const termsA = distinctiveTerms(corpus, paperA.id, paperB.id, 3);
  const termsB = distinctiveTerms(corpus, paperB.id, paperA.id, 3);
  if (termsA.length) {
    differences.push(`"${shortTitle(paperA.title)}" focuses more on ${termsA.join(', ')}.`);
  }
  if (termsB.length) {
    differences.push(`"${shortTitle(paperB.title)}" focuses more on ${termsB.join(', ')}.`);
  }
  if (!differences.length) {
    differences.push('Both papers use very similar terminology and cover closely related ground.');
  }

  const verdict =
    similarity >= 65
      ? `The papers show strong textual overlap (${similarity}%) and likely share a closely related research area. Compare their methods and limitations to spot where they diverge.`
      : similarity >= 35
        ? `The papers show moderate overlap (${similarity}%): they share some themes but differ in focus. Their contrasting methods or datasets may point to a useful research gap.`
        : `The papers show low textual overlap (${similarity}%), suggesting different focus areas. They may still be combined for cross-domain ideas.`;

  return {
    similarity,
    provider: 'offline',
    result: { commonThemes, differences, comparison, verdict },
  };
}

module.exports = {
  tokenize,
  buildCorpus,
  cosine,
  similarityScore,
  rankRelated,
  sharedKeywords,
  distinctiveTerms,
  extractPaperFields,
  offlineCompare,
};
