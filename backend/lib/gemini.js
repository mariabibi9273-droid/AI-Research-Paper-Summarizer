const DEFAULT_MODEL = 'gemini-3.5-flash-lite';
const DEFAULT_FALLBACK_MODEL = 'gemini-3.1-flash-lite';
const DEFAULT_TIMEOUT_MS = 20000;
const RETRY_DELAYS_MS = [700, 1500];
const RETRYABLE_STATUS = new Set([500, 502, 503, 504]);

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

function modelCandidates() {
  const primary = process.env.GEMINI_MODEL || DEFAULT_MODEL;
  const fallback = process.env.GEMINI_FALLBACK_MODEL || DEFAULT_FALLBACK_MODEL;
  return [...new Set([primary, fallback].filter(Boolean))];
}

function extractText(data) {
  return (data?.candidates?.[0]?.content?.parts || [])
    .map((part) => part.text || '')
    .join('')
    .trim();
}

/**
 * Calls Gemini generateContent with short retries on transient server errors
 * (503 high demand etc.) and a fallback model if the primary is unavailable.
 */
async function generateContent({ prompt, generationConfig }) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error('GEMINI_API_KEY is not set.');
  const timeoutMs = Number(process.env.GEMINI_TIMEOUT_MS) || DEFAULT_TIMEOUT_MS;

  let lastError = null;

  for (const model of modelCandidates()) {
    const url = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
      model
    )}:generateContent`;

    for (let attempt = 0; attempt <= RETRY_DELAYS_MS.length; attempt += 1) {
      let response;
      try {
        response = await fetch(url, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'x-goog-api-key': apiKey,
          },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig,
          }),
          signal: AbortSignal.timeout(timeoutMs),
        });
      } catch (err) {
        lastError = new Error(`Gemini request failed: ${err.message}`);
        if (attempt < RETRY_DELAYS_MS.length) {
          await sleep(RETRY_DELAYS_MS[attempt]);
          continue;
        }
        break;
      }

      if (response.ok) {
        return { data: await response.json(), model };
      }

      const body = await response.text().catch(() => '');
      const error = new Error(
        `Gemini request failed (${response.status}): ${body.slice(0, 200)}`
      );
      lastError = error;

      if (RETRYABLE_STATUS.has(response.status)) {
        if (attempt < RETRY_DELAYS_MS.length) {
          await sleep(RETRY_DELAYS_MS[attempt]);
          continue;
        }
        break; // try the fallback model
      }

      if (response.status === 404) {
        break; // model unavailable for this key -> try the fallback model
      }

      throw error; // 400/401/403/429 -> fail fast, caller falls back offline
    }
  }

  throw lastError || new Error('Gemini request failed.');
}

module.exports = { generateContent, extractText, modelCandidates };
