/**
 * Extracts plain text from the note HTML.
 * @param {string} html
 * @returns {string}
 */
export default function getNoteText(html) {
  if (!html) return '';
  const spaced = html.replace(/<\/(?:p|h[1-6]|li|pre|blockquote)>|<br\s*\/?>/gi, '$& ');
  const { body } = new DOMParser().parseFromString(spaced, 'text/html');
  return body.textContent.replace(/\s+/g, ' ').trim();
}
