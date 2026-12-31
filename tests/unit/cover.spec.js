import { describe, it, expect } from 'vitest';
import { isIconUrl, isLogoSize } from '@/services/cover';

describe('isIconUrl', () => {
  it.each([
    'https://example.com/favicon.ico',
    'https://example.com/favicon-32x32.png?v=2',
    'https://example.com/img/apple-touch-icon.png',
    'https://example.com/android-chrome-512x512.png',
    'https://example.com/brand.ico#main',
    'https://example.com/icon-512.png',
    'https://example.com/app-icon.png',
  ])('recognizes an icon: %s', (image) => {
    expect(isIconUrl({ image, favicon: null })).toBe(true);
  });

  it('recognizes the icon of the page itself', () => {
    expect(isIconUrl({ image: 'https://example.com/logo.svg', favicon: 'https://example.com/logo.svg' })).toBe(true);
  });

  it.each([
    'https://example.com/og/preview.png',
    'https://example.com/favicon-guide/cover.jpg',
    'https://example.com/iconic-photo.jpg',
    'data:image/jpeg;base64,AAAA',
    null,
  ])('keeps a normal picture: %s', (image) => {
    expect(isIconUrl({ image, favicon: null })).toBe(false);
  });
});

describe('isLogoSize', () => {
  it.each([
    ['app icon', 180, 180, true],
    ['avatar', 400, 400, true],
    ['book cover', 260, 400, false],
    ['album cover', 500, 500, false],
    ['video preview', 320, 180, false],
    ['wide preview', 1200, 630, false],
  ])('%s %ix%i', (name, width, height, expected) => {
    expect(isLogoSize(width, height)).toBe(expected);
  });
});
