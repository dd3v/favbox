import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import AppConfirmation from '@/components/app/AppConfirmation.vue';
import { skipDeleteConfirmation } from '@/composables/useAppSettings';

vi.mock('webextension-polyfill', () => ({ default: {} }));

globalThis.ResizeObserver ??= class {
  observe() {}

  unobserve() {}

  disconnect() {}
};

enableAutoUnmount(afterEach);

const ask = async () => {
  const wrapper = mount(AppConfirmation, {
    attachTo: document.body,
    slots: { title: 'Delete bookmark', cancel: 'Cancel', confirm: 'Delete' },
  });
  const answer = vi.fn();
  wrapper.vm.request().then(answer);
  await flushPromises();
  return answer;
};
const dialog = () => document.querySelector('[role=dialog]');
const click = async (text) => {
  [...document.querySelectorAll('button')].find((button) => button.textContent.trim() === text).click();
  await flushPromises();
};
const tick = async () => {
  document.querySelector('#confirmation-remember').click();
  await flushPromises();
};

beforeEach(() => {
  document.body.innerHTML = '';
  skipDeleteConfirmation.value = false;
});

describe('AppConfirmation', () => {
  it('should wait for an answer', async () => {
    const answer = await ask();
    expect(dialog()).not.toBeNull();
    expect(answer).not.toHaveBeenCalled();
  });

  it('should answer yes only after Delete', async () => {
    const answer = await ask();
    await click('Delete');
    expect(answer).toHaveBeenCalledWith(true);
    expect(skipDeleteConfirmation.value).toBe(false);
  });

  it('should answer no after Cancel', async () => {
    const answer = await ask();
    await click('Cancel');
    expect(answer).toHaveBeenCalledWith(false);
  });

  it('should answer no after Escape', async () => {
    const answer = await ask();
    window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true, cancelable: true }));
    await flushPromises();
    expect(answer).toHaveBeenCalledWith(false);
  });

  it('should not ask again after the tick and Delete', async () => {
    await ask();
    await tick();
    await click('Delete');
    expect(skipDeleteConfirmation.value).toBe(true);
  });

  it('should ask again after the tick and Cancel', async () => {
    const answer = await ask();
    await tick();
    await click('Cancel');
    expect(answer).toHaveBeenCalledWith(false);
    expect(skipDeleteConfirmation.value).toBe(false);
  });

  it('should answer yes without the window when asking is turned off', async () => {
    skipDeleteConfirmation.value = true;
    const answer = await ask();
    expect(answer).toHaveBeenCalledWith(true);
    expect(dialog()).toBeNull();
  });
});
