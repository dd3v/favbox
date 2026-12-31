const DAY = 24 * 60 * 60 * 1000;
const relative = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });

const pad = (number) => String(number).padStart(2, '0');

/**
 * @param {Date} date
 * @returns {string} "2026-12-20"
 */
export const formatDay = (date) => `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;

/**
 * @param {string} day "2026-12-20"
 * @returns {number}
 */
export const startOfDay = (day) => new Date(`${day}T00:00:00.000`).getTime();

/**
 * @param {string} day "2026-12-20"
 * @returns {number}
 */
export const endOfDay = (day) => new Date(`${day}T23:59:59.999`).getTime();

/**
 * @param {number|string|Date} value
 * @param {Date} now
 * @returns {string} "today", "3 days ago", "Nov 14"
 */
export function formatRelativeDate(value, now = new Date()) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return '';
  const days = Math.round((startOfDay(formatDay(now)) - startOfDay(formatDay(date))) / DAY);
  if (days >= 0 && days < 7) return relative.format(-days, 'day');
  return date.toLocaleDateString('en', {
    month: 'short',
    day: 'numeric',
    ...(date.getFullYear() !== now.getFullYear() && { year: 'numeric' }),
  });
}
