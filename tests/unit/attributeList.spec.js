import { afterEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import AttributeList from '@/ext/browser/components/AttributeList.vue';

function Observer() {
  Object.assign(this, { observe() {}, unobserve() {}, disconnect() {} });
}
vi.stubGlobal('ResizeObserver', Observer);
vi.stubGlobal('IntersectionObserver', Observer);
enableAutoUnmount(afterEach);

const press = async (options) => {
  const wrapper = mount(AttributeList, {
    attachTo: document.body,
    props: { modelValue: [], items: [], sort: 'count:desc', includes: { tag: true }, term: '' },
    global: { directives: { tooltip: {} } },
  });
  await flushPromises();
  const event = new KeyboardEvent('keydown', { ...options, bubbles: true, cancelable: true });
  document.body.dispatchEvent(event);
  await flushPromises();
  const isOpen = wrapper.find('[aria-label="Sort and filter"]').attributes('aria-expanded') === 'true';
  return { isOpen, isHandled: event.defaultPrevented };
};

describe('hotkey of the sort menu', () => {
  it.each([
    ['English', { key: '/', code: 'Slash', ctrlKey: true }],
    ['English on Mac', { key: '/', code: 'Slash', metaKey: true }],
    ['Russian', { key: '.', code: 'Slash', ctrlKey: true }],
    ['German', { key: '/', code: 'Digit7', ctrlKey: true, shiftKey: true }],
  ])('should open the menu: %s', async (name, options) => {
    expect(await press(options)).toEqual({ isOpen: true, isHandled: true });
  });

  it.each([
    ['zoom out in German', { key: '-', code: 'Slash', ctrlKey: true }],
    ['undo in Dvorak', { key: 'z', code: 'Slash', ctrlKey: true }],
    ['a dot in English', { key: '.', code: 'Period', ctrlKey: true }],
    ['a slash in a text', { key: '/', code: 'Slash' }],
  ])('should leave other keys alone: %s', async (name, options) => {
    expect(await press(options)).toEqual({ isOpen: false, isHandled: false });
  });
});
