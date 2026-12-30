<template>
  <div class="flex flex-col gap-y-2.5">
    <AppField
      as="label"
      :icon="PhText"
      class="cursor-text"
    >
      <span class="group relative min-w-0 flex-1 py-1.75">
        <span
          dir="auto"
          aria-hidden="true"
          class="line-clamp-2 break-words group-focus-within:hidden"
          :class="{ 'text-gray-500 dark:text-neutral-400': !title }"
        >{{ title || 'Page title' }}</span>
        <textarea
          id="title"
          v-model="title"
          rows="1"
          dir="auto"
          :required="required"
          spellcheck="false"
          placeholder="Page title"
          aria-label="Page title"
          class="field-sizing-content absolute inset-0 block max-h-10 w-full resize-none border-0 bg-transparent px-0 py-1.75 text-ui leading-5 opacity-0 placeholder:text-gray-500 focus:static focus:py-0 focus:opacity-100 focus:outline-none focus:ring-0 dark:placeholder:text-neutral-400"
          @keydown.enter="submit"
        />
      </span>
    </AppField>
    <AppFolderSelect
      v-model="folderId"
      :folders="folders"
      :default-expand-level="expandLevel"
    />
    <AppTagInput
      v-model="tags"
      :max="5"
      :suggestions="suggestions"
      placeholder="Tag it and press enter"
    />
  </div>
</template>

<script setup>
import AppField from '@/components/app/AppField.vue';
import AppFolderSelect from '@/components/app/AppFolderSelect.vue';
import AppTagInput from '@/components/app/AppTagInput.vue';
import PhText from '~icons/ph/text-t';

defineProps({
  folders: {
    type: Array,
    required: true,
  },
  suggestions: {
    type: Array,
    default: () => [],
  },
  expandLevel: {
    type: Number,
    default: 0,
  },
  required: {
    type: Boolean,
    default: false,
  },
});
const title = defineModel('title', {
  type: String,
  default: '',
  set: (value) => value.replace(/\s*\n\s*/g, ' '),
});
const folderId = defineModel('folderId', { type: [String, Number], default: null });
const tags = defineModel('tags', { type: Array, default: () => [] });

const submit = (event) => {
  if (event.isComposing) return;
  event.preventDefault();
  event.target.form.requestSubmit();
};
</script>
