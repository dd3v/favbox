export default function escapeRegExp(string) {
  return string.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

/**
 * @param {string} term
 * @returns {RegExp}
 */
export const buildTermRegex = (term) => {
  const regexPattern = term.split(/\s+/).map((word) => `(?=.*${escapeRegExp(word)})`).join('');
  return new RegExp(`^${regexPattern}.*$`, 'is');
};

const SEARCH_FIELDS = ['title', 'description', 'url', 'domain', 'keywords'];

/**
 * @param {string} term
 * @returns {object}
 */
export const buildTermWhere = (term) => {
  const regex = buildTermRegex(term);
  return SEARCH_FIELDS.reduceRight((or, field) => ({ [field]: { regex }, ...(or && { or }) }), null);
};

/**
 * @param {string} term
 * @returns {Function}
 */
export const buildTermTest = (term) => {
  const regex = buildTermRegex(term);
  return (bookmark) => SEARCH_FIELDS.flatMap((field) => bookmark[field] ?? []).some((text) => regex.test(text));
};

/**
 * @param {string} text
 * @returns {string}
 */
export const escapeHtml = (text) => text.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;');
