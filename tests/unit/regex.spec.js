import { describe, expect, it } from 'vitest';
import { buildTermRegex, buildTermTest, buildTermWhere, escapeHtml } from '@/storage/regex';

describe('buildTermRegex', () => {
  it.each([
    ['rust', 'Fast database written in Rust'],
    ['rust fast', 'Fast database written in Rust'],
    ['rust', 'Fast database\nwritten in Rust'],
    ['fast', 'Fast database\nwritten in Rust'],
    ['fast rust', 'Fast database\r\nwritten in Rust'],
    ['c++', 'Modern C++'],
  ])('should find "%s" in %j', (term, text) => {
    expect(buildTermRegex(term).test(text)).toBe(true);
  });

  it('should not find a text without one of the words', () => {
    expect(buildTermRegex('fast go').test('Fast database\nwritten in Rust')).toBe(false);
  });

  it('should find special characters in a note', () => {
    const note = '<p>R&amp;D plan</p><p>a &lt; b</p>';
    expect(buildTermRegex(escapeHtml('R&D')).test(note)).toBe(true);
    expect(buildTermRegex(escapeHtml('a < b')).test(note)).toBe(true);
    expect(buildTermRegex(escapeHtml('R&B')).test(note)).toBe(false);
  });
});

describe('buildTermTest', () => {
  const bookmark = {
    title: 'Fast database', description: null, url: 'https://meili.example/docs', domain: 'meili.example', keywords: ['search engine', 'rust'],
  };

  it.each(['fast', 'DATABASE fast', 'docs', 'meili.example', 'engine search', 'rust'])('should find "%s"', (term) => {
    expect(buildTermTest(term)(bookmark)).toBe(true);
  });

  it.each(['go', 'null', 'fast rust', 'engine rust'])('should not find "%s"', (term) => {
    expect(buildTermTest(term)(bookmark)).toBe(false);
  });

  it('should work without keywords', () => {
    expect(buildTermTest('fast')({ title: 'Fast database' })).toBe(true);
  });
});

describe('buildTermWhere', () => {
  it('should look in the same fields as buildTermTest', () => {
    const fields = [];
    for (let where = buildTermWhere('rust'); where; where = where.or) fields.push(Object.keys(where)[0]);
    expect(fields).toEqual(['title', 'description', 'url', 'domain', 'keywords']);
    fields.forEach((field) => expect(buildTermTest('rust')({ [field]: 'Rust' })).toBe(true));
  });
});
