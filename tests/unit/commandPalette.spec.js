import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import CommandPalette from '@/ext/browser/components/CommandPalette.vue';

const { search } = vi.hoisted(() => ({ search: vi.fn() }));
vi.mock('@/storage/attribute', () => ({ default: function AttributeStorage() { this.search = search; } }));

const ALL = [{ key: 'tag', value: 'accessibility' }, { key: 'domain', value: 'youtube.com' }];
search.mockImplementation(async (includes, by, direction, term) => ALL.filter((item) => item.value.includes(term)));

function Observer() {
  Object.assign(this, { observe() {}, unobserve() {}, disconnect() {} });
}
vi.stubGlobal('ResizeObserver', Observer);
vi.stubGlobal('IntersectionObserver', Observer);
Element.prototype.scrollIntoView = () => {};
Element.prototype.scrollTo = () => {};
enableAutoUnmount(afterEach);

const field = () => document.querySelector('[aria-label="Search command palette"]');
const names = () => [...document.querySelectorAll('[role=menuitem]')].map((item) => item.textContent.trim());
const type = (text) => { field().value = text; field().dispatchEvent(new Event('input')); };
const enter = () => field().dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter' }));

describe('Quick search', () => {
  it('should not choose from the old list while the new one is on its way', async () => {
    const wrapper = mount(CommandPalette, { attachTo: document.body });
    wrapper.vm.toggle();
    await vi.waitFor(() => expect(names()).toEqual(['accessibility', 'youtube.com']));

    type('you');
    await Promise.resolve();
    enter();
    expect(wrapper.emitted('onSelected')).toBeUndefined();

    await vi.waitFor(() => expect(names()).toEqual(['youtube.com']));
    enter();
    expect(wrapper.emitted('onSelected')).toEqual([[[{ key: 'domain', value: 'youtube.com' }]]]);
  });
});
