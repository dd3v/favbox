import { afterEach, describe, expect, it } from 'vitest';
import { enableAutoUnmount, mount } from '@vue/test-utils';
import AppTagInput from '@/components/app/AppTagInput.vue';

enableAutoUnmount(afterEach);

const options = (wrapper) => wrapper.findAll('[role=option]').map((option) => option.text());
const press = (wrapper, key) => wrapper.get('input').trigger('keydown', { key });
describe('AppTagInput', () => {
  const suggestions = ['bread', 'docker', 'docs', 'productivity', 'dev', 'design', 'data'];
  const mountTags = (tags = []) => {
    const wrapper = mount(AppTagInput, {
      props: { modelValue: tags, suggestions, 'onUpdate:modelValue': (modelValue) => wrapper.setProps({ modelValue }) },
      attachTo: document.body,
    });
    return wrapper;
  };

  it('should offer the typed text first, then the tags that start with it', async () => {
    const wrapper = mountTags();
    await wrapper.get('input').setValue('do');
    expect(options(wrapper)).toEqual(['doNew tag', 'docker', 'docs']);

    await wrapper.get('input').setValue('docs');
    expect(options(wrapper)).toEqual(['docs']);

    await wrapper.get('input').setValue('d');
    expect(options(wrapper)).toEqual(['dNew tag', 'docker', 'docs', 'dev', 'design']);
  });

  it('should add the typed text and not a similar tag', async () => {
    const wrapper = mountTags();
    await wrapper.get('input').setValue('do');
    await press(wrapper, 'Enter');
    expect(wrapper.props('modelValue')).toEqual(['do']);
    expect(wrapper.get('input').element.value).toBe('');
    expect(options(wrapper)).toEqual([]);
  });

  it('should add the tag chosen in the list', async () => {
    const wrapper = mountTags(['css']);
    await wrapper.get('input').setValue('do');
    await wrapper.findAll('[role=option]')[2].trigger('mousedown', { button: 0 });
    expect(wrapper.props('modelValue')).toEqual(['css', 'docs']);
  });

  it('should keep the typed tag when the field loses focus', async () => {
    const wrapper = mountTags();
    await wrapper.get('input').setValue('work');
    await wrapper.get('input').trigger('blur');
    expect(wrapper.props('modelValue')).toEqual(['work']);
  });

  it('should keep the typed tag even when nothing is chosen in the list', async () => {
    const wrapper = mountTags();
    await wrapper.get('input').setValue('work');
    await press(wrapper, 'Escape');
    await wrapper.get('input').trigger('blur');
    expect(wrapper.props('modelValue')).toEqual(['work']);
  });

  it('should not add the same tag twice or more tags than allowed', async () => {
    const wrapper = mountTags(['a', 'b', 'c', 'docs']);
    await wrapper.get('input').setValue('docs');
    await press(wrapper, 'Enter');
    expect(wrapper.props('modelValue')).toEqual(['a', 'b', 'c', 'docs']);

    await wrapper.get('input').setValue('dev');
    await press(wrapper, 'Enter');
    await wrapper.get('input').setValue('data');
    expect(options(wrapper)).toEqual([]);
    expect(wrapper.text()).toContain('5 tags at most');
    await press(wrapper, 'Enter');
    expect(wrapper.props('modelValue')).toEqual(['a', 'b', 'c', 'docs', 'dev']);
  });

  it('should remove one tag and leave the given list as it was', async () => {
    const tags = ['vue', 'css', 'docs'];
    const wrapper = mountTags(tags);
    await press(wrapper, 'Backspace');
    expect(wrapper.props('modelValue')).toEqual(['vue', 'css']);
    await wrapper.get('button[aria-label=Remove]').trigger('click');
    expect(wrapper.props('modelValue')).toEqual(['css']);
    expect(tags).toEqual(['vue', 'css', 'docs']);
  });
});
