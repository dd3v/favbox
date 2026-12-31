import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { enableAutoUnmount, flushPromises, mount } from '@vue/test-utils';
import { Treeselect } from '@zanmato/vue3-treeselect';
import AppTagInput from '@/components/app/AppTagInput.vue';
import AppFolderSelect from '@/components/app/AppFolderSelect.vue';

enableAutoUnmount(afterEach);

describe('Escape in a field with an open list', () => {
  const page = vi.fn();
  beforeEach(() => {
    page.mockClear();
    window.addEventListener('keydown', page);
  });
  afterEach(() => window.removeEventListener('keydown', page));

  it('should close only the list of tags, the next one goes to the page', async () => {
    const wrapper = mount(AppTagInput, { props: { suggestions: ['vue', 'vite'] }, attachTo: document.body });
    const field = wrapper.get('input');
    await field.setValue('v');
    expect(wrapper.find('[role=listbox]').exists()).toBe(true);

    await field.trigger('keydown', { key: 'Escape' });
    expect(wrapper.find('[role=listbox]').exists()).toBe(false);
    expect(field.element.value).toBe('v');
    expect(page).not.toHaveBeenCalled();

    await field.trigger('keydown', { key: 'Escape' });
    expect(page).toHaveBeenCalledTimes(1);
  });

  it('should close only the list of folders, the next one goes to the page', async () => {
    const wrapper = mount(AppFolderSelect, { props: { folders: [{ id: '1', label: 'Work' }], modelValue: '1' }, attachTo: document.body });
    const select = wrapper.getComponent(Treeselect);
    select.vm.openMenu();
    await flushPromises();
    expect(select.vm.menu.isOpen).toBe(true);

    await wrapper.get('input').trigger('keydown', { key: 'Escape', keyCode: 27 });
    expect(select.vm.menu.isOpen).toBe(false);
    expect(page).not.toHaveBeenCalled();

    await wrapper.get('input').trigger('keydown', { key: 'Escape', keyCode: 27 });
    expect(page).toHaveBeenCalledTimes(1);
  });
});
