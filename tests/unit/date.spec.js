import {
  afterEach, describe, expect, it, vi,
} from 'vitest';
import {
  endOfDay, formatDay, formatRelativeDate, startOfDay,
} from '@/services/date';

afterEach(() => vi.unstubAllEnvs());

describe.each([
  ['Asia/Tokyo', -9],
  ['Europe/London', 0],
  ['America/New_York', 5],
  ['Pacific/Auckland', -13],
])('local day in %s', (zone, hours) => {
  it('should keep the day that was picked', () => {
    vi.stubEnv('TZ', zone);
    expect(new Date(2026, 11, 20).getTimezoneOffset()).toBe(hours * 60);

    const picked = new Date(2026, 11, 20);
    expect(formatDay(picked)).toBe('2026-12-20');
    expect(formatDay(new Date(2026, 11, 20, 23, 59))).toBe('2026-12-20');
    expect(startOfDay('2026-12-20')).toBe(picked.getTime());
    expect(endOfDay('2026-12-20')).toBe(new Date(2026, 11, 21).getTime() - 1);
  });
});

const now = new Date(2026, 11, 30, 9, 0);

describe('formatRelativeDate', () => {
  it('uses words for the last week', () => {
    expect(formatRelativeDate(new Date(2026, 11, 30, 1, 0), now)).toBe('today');
    expect(formatRelativeDate(new Date(2026, 11, 29, 23, 59), now)).toBe('yesterday');
    expect(formatRelativeDate(new Date(2026, 11, 27, 12, 0), now)).toBe('3 days ago');
  });

  it('uses a short date for older days and adds the year only when it differs', () => {
    expect(formatRelativeDate(new Date(2026, 10, 14), now)).toBe('Nov 14');
    expect(formatRelativeDate(new Date(2024, 10, 14), now)).toBe('Nov 14, 2024');
  });

  it('shows a date for the future and nothing for a broken value', () => {
    expect(formatRelativeDate(new Date(2027, 0, 2), now)).toBe('Jan 2, 2027');
    expect(formatRelativeDate('nope', now)).toBe('');
  });
});
