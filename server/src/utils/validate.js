class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

const clean = (v) => String(v ?? '').trim();
const escapeRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

// Accepts http(s) URLs, and a local path like /pdfs/file.pdf. Anything else (javascript:, data:...) is rejected.
function sanitizeUrl(url = '', { allowRelative = true } = {}) {
  const t = clean(url);
  if (!t) return '';
  if (allowRelative && t.startsWith('/') && !t.startsWith('//') && !t.includes('\\')) return t;
  try {
    const p = new URL(t);
    return p.protocol === 'http:' || p.protocol === 'https:' ? t : '';
  } catch {
    return '';
  }
}

async function uniqueSlug(Model, base, fallback, extraFilter = {}) {
  const root = base || fallback;
  let slug = root;
  let n = 2;
  while (await Model.exists({ ...extraFilter, slug })) {
    slug = `${root}-${n}`;
    n += 1;
  }
  return slug;
}

module.exports = { HttpError, clean, escapeRegex, sanitizeUrl, uniqueSlug };