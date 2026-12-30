import { mount } from '@vue/test-utils';
import { describe, expect, it, vi } from 'vitest';
import SavedBookmark from '@/ext/popup/components/SavedBookmark.vue';
import BookmarkMeta from '@/ext/browser/components/BookmarkMeta.vue';
import DuplicateCard from '@/ext/browser/components/card/DuplicateCard.vue';
import PinnedCard from '@/ext/browser/components/card/PinnedCard.vue';
import ListView from '@/ext/browser/components/card/type/ListView.vue';

vi.mock('webextension-polyfill', () => ({ default: {} }));

const bookmark = { id: '1', title: 'Title', url: 'https://a.com/', domain: 'a.com', folderName: 'Work', tags: [] };
const options = (extra) => ({
  props: { bookmark: { ...bookmark, ...extra }, domain: 'a.com' },
  global: { stubs: { BookmarkFavicon: true, BookmarkThumb: true, CardAction: true } },
});

describe.each([
  ['BookmarkMeta', BookmarkMeta],
  ['ListView', ListView],
  ['PinnedCard', PinnedCard],
  ['SavedBookmark', SavedBookmark],
])('%s', (name, component) => {
  it('should show the date', () => {
    const now = Date.now();
    expect(mount(component, options({ dateAdded: now, updatedAt: now })).find('time').text()).toBe('today');
  });

  it('should show a bookmark without a date', () => {
    const wrapper = mount(component, options());
    expect(wrapper.find('time').exists()).toBe(false);
    expect(wrapper.text()).toMatch(/Title|a\.com/);
  });
});

describe('DuplicateCard', () => {
  it('should leave out the date when there is none', () => {
    expect(mount(DuplicateCard, options()).find('p').text()).toBe('In Work');
    expect(mount(DuplicateCard, options({ dateAdded: Date.now() })).find('p').text()).toBe('In Work · added today');
  });
});
