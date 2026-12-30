import { describe, it, expect } from 'vitest';
import getNoteText from '@/services/noteText';

describe('getNoteText', () => {
  it('is empty without a note', () => {
    expect(getNoteText('')).toBe('');
    expect(getNoteText(null)).toBe('');
    expect(getNoteText('<p></p>')).toBe('');
  });

  it('keeps a word with bold letters together', () => {
    expect(getNoteText('<p>Check <strong>cursor</strong>s</p>')).toBe('Check cursors');
  });

  it('puts a space between paragraphs, lines and list items', () => {
    expect(getNoteText('<h2>Plan</h2><ul><li><p>one</p></li><li><p>two</p></li></ul><p>a<br>b</p>')).toBe('Plan one two a b');
  });

  it('decodes entities and does not run the markup', () => {
    expect(getNoteText('<p>a &lt;b&gt; &amp; c</p><img src="x" onerror="alert(1)">')).toBe('a <b> & c');
  });
});
