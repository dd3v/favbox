<template>
  <Combobox
    as="div"
    class="relative"
    :model-value="null"
    @update:model-value="add"
  >
    <AppField
      :icon="PhTag"
      class="cursor-text"
      @click="focus"
    >
      <div class="flex min-w-0 flex-1 flex-wrap items-center gap-1 py-1.25">
        <AppTag
          v-for="tag in tags"
          :key="tag"
          flat
          closable
          @on-close="remove(tag)"
        >
          {{ tag }}
        </AppTag>
        <ComboboxInput
          ref="inputRef"
          class="field-sizing-content h-6 min-w-8 max-w-full grow border-0 bg-transparent p-0 text-ui placeholder:text-gray-500 focus:outline-none focus:ring-0 dark:placeholder:text-neutral-400"
          maxlength="25"
          autocomplete="off"
          aria-label="Tags"
          :placeholder="tags.length ? '' : placeholder"
          :display-value="() => query"
          @change="query = $event.target.value"
          @keydown.enter.prevent="addTyped"
          @keydown.backspace="removeLast"
          @blur="add(query.trim())"
        />
        <span
          v-if="query && isFull"
          class="shrink-0 text-xs text-gray-500 dark:text-neutral-400"
        >{{ max }} tags at most</span>
      </div>
    </AppField>
    <div
      v-if="options.length"
      class="absolute inset-x-0 top-full z-10 pb-3 pt-1"
    >
      <ComboboxOptions
        class="rounded-xl bg-white p-1.5 text-ui text-gray-700 shadow-xl ring-1 ring-black/5 focus:outline-none dark:bg-neutral-900 dark:text-neutral-300 dark:ring-white/10"
      >
        <ComboboxOption
          v-for="(tag, index) in options"
          :key="tag"
          v-slot="{ active }"
          as="template"
          :value="tag"
          :order="index"
        >
          <li
            class="flex h-8 cursor-pointer items-center gap-x-2 rounded-lg px-2"
            :class="{ 'bg-gray-200/60 text-black dark:bg-neutral-800 dark:text-white': active }"
          >
            <span class="truncate">{{ tag }}</span>
            <span
              v-if="!suggestions.includes(tag)"
              class="ml-auto shrink-0 text-xs text-gray-500 dark:text-neutral-400"
            >New tag</span>
          </li>
        </ComboboxOption>
      </ComboboxOptions>
    </div>
  </Combobox>
</template>

<script setup>
import { computed, ref, useTemplateRef } from 'vue';
import {
  Combobox, ComboboxInput, ComboboxOption, ComboboxOptions,
} from '@headlessui/vue';
import AppField from '@/components/app/AppField.vue';
import AppTag from '@/components/app/AppTag.vue';
import PhTag from '~icons/ph/tag';

const VISIBLE_OPTIONS = 5;

const props = defineProps({
  max: { type: Number, default: 5 },
  placeholder: { type: String, default: 'Enter a tag' },
  suggestions: { type: Array, default: () => [] },
});
const tags = defineModel({ type: Array, default: () => [] });

const query = ref('');
const inputRef = useTemplateRef('inputRef');
const isFull = computed(() => tags.value.length >= props.max);

const findSimilar = (text) => {
  const position = (tag) => tag.toLowerCase().indexOf(text.toLowerCase());
  return props.suggestions
    .filter((tag) => position(tag) !== -1)
    .sort((a, b) => position(a) - position(b));
};

const options = computed(() => {
  const text = query.value.trim();
  if (!text || isFull.value) return [];
  return [...new Set([text, ...findSimilar(text)])]
    .filter((tag) => !tags.value.includes(tag))
    .slice(0, VISIBLE_OPTIONS);
});

const focus = () => inputRef.value.el.focus();

const add = (tag) => {
  if (tag && !isFull.value && !tags.value.includes(tag)) tags.value = [...tags.value, tag];
  query.value = '';
};

const addTyped = (event) => {
  if (!event.isComposing) add(query.value.trim());
};

const remove = (tag) => {
  tags.value = tags.value.filter((item) => item !== tag);
  focus();
};

const removeLast = (event) => {
  if (!query.value && !event.isComposing) tags.value = tags.value.slice(0, -1);
};
</script>
