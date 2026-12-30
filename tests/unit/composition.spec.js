import { describe, expect, it } from 'vitest';
import { mount } from '@vue/test-utils';
import AppTagInput from '@/components/app/AppTagInput.vue';
import SearchTerm from '@/ext/browser/components/SearchTerm.vue';

const press = (wrapper, key, isComposing) => wrapper.find('input').element
  .dispatchEvent(new KeyboardEvent('keydown', { key, isComposing, bubbles: true, cancelable: true }));

describe('typing Chinese or Japanese characters', () => {
  it('should not change the tags of a form before the word is ready', async () => {
    const wrapper = mount(AppTagInput, { props: { modelValue: ['vue', 'css'] } });
    const field = wrapper.get('input');
    await field.trigger('compositionstart');
    press(wrapper, 'Backspace', true);
    await field.setValue('前');
    press(wrapper, 'Enter', true);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    await field.trigger('compositionend');
    press(wrapper, 'Enter', false);
    expect(wrapper.emitted('update:modelValue')).toEqual([[['vue', 'css', '前']]]);
  });

  it('should not change the filters of the search before the word is ready', async () => {
    const wrapper = mount(SearchTerm, {
      props: { modelValue: [{ key: 'tag', value: 'vue' }] },
      global: { stubs: { CommandPalette: true } },
    });
    press(wrapper, 'Backspace', true);
    await wrapper.find('input').setValue('前');
    press(wrapper, 'Enter', true);
    expect(wrapper.emitted('update:modelValue')).toBeUndefined();

    press(wrapper, 'Enter', false);
    expect(wrapper.emitted('update:modelValue')).toEqual([[[{ key: 'tag', value: 'vue' }, { key: 'term', value: '前' }]]]);
  });
});
