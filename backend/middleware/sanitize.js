/**
 * Custom input sanitizer (replaces express-mongo-sanitize).
 *
 * Why custom? express-mongo-sanitize reassigns req.query, but Express 5
 * defines req.query as a getter-only property, so that package throws
 * "Cannot set property query" on every request.
 *
 * What it does: strips MongoDB "operator injection" keys from JSON bodies.
 *   - keys starting with "$"  (e.g. $where, $ne, $gt)  -> removed
 *   - keys containing "."     (dotted path injection)   -> removed
 *
 * Values are left untouched - only dangerous KEY NAMES are removed, so
 * emails and normal text are never corrupted.
 */

const DANGEROUS_KEY = /^\$|\./;

function clean(value) {
  if (Array.isArray(value)) {
    return value.map(clean);
  }

  if (value !== null && typeof value === "object") {
    const result = {};
    for (const [key, val] of Object.entries(value)) {
      if (!DANGEROUS_KEY.test(key)) {
        result[key] = clean(val);
      }
    }
    return result;
  }

  return value;
}

const sanitizeInput = (req, res, next) => {
  if (req.body && typeof req.body === "object") {
    req.body = clean(req.body);
  }
  next();
};

module.exports = { sanitizeInput };
