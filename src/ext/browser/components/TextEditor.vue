<template>
  <div
    v-if="editor"
    class="flex w-full flex-1 flex-col"
  >
    <div class="sticky top-0 z-10 bg-white/75 py-3 backdrop-blur-md dark:bg-black/70">
      <div class="mx-auto w-full max-w-2xl px-4">
        <div
          role="toolbar"
          aria-label="Formatting"
          class="flex w-fit max-w-full flex-wrap items-center gap-0.5 rounded-xl bg-gray-100 p-1 dark:bg-neutral-900"
        >
          <AppTooltip
            v-for="tool in TOOLS"
            :key="tool.label"
            :label="tool.label"
            :keys="tool.keys"
          >
            <button
              type="button"
              :aria-label="tool.label"
              :aria-pressed="editor.isActive(...tool.active)"
              class="flex size-8 items-center justify-center rounded-lg transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:focus-visible:ring-white"
              :class="editor.isActive(...tool.active)
                ? 'bg-white text-black shadow-sm dark:bg-neutral-700/70 dark:text-white'
                : 'text-gray-500 hover:text-black dark:text-neutral-400 dark:hover:text-white'"
              @click="tool.run(editor.chain().focus()).run()"
            >
              <component
                :is="tool.icon"
                class="size-4.5"
                aria-hidden="true"
              />
            </button>
          </AppTooltip>
        </div>
      </div>
    </div>
    <div class="mx-auto flex w-full max-w-2xl flex-1 flex-col px-5 pt-5">
      <a
        :href="bookmark.url"
        target="_blank"
        rel="noopener noreferrer"
        class="group/link mb-6 block rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:focus-visible:ring-white"
      >
        <span class="flex items-center gap-x-1.5 text-xs text-gray-500 dark:text-neutral-400">
          <BookmarkFavicon
            :bookmark="bookmark"
            class="size-4 shrink-0 overflow-hidden rounded-sm"
          />
          {{ bookmark.domain }}
          <PhArrowUpRight
            class="size-3.5 opacity-0 transition-opacity group-hover/link:opacity-100"
            aria-hidden="true"
          />
        </span>
        <h1
          dir="auto"
          class="mt-2 break-words text-xl font-semibold leading-snug text-black dark:text-white"
        >
          {{ bookmark.title || bookmark.url }}
        </h1>
      </a>
      <div class="relative flex flex-1 flex-col">
        <p
          v-if="editor.isEmpty"
          class="pointer-events-none absolute inset-x-0 top-0 text-base leading-7 text-gray-500 dark:text-neutral-400"
          aria-hidden="true"
        >
          Write a note…
        </p>
        <EditorContent
          :editor="editor"
          class="flex flex-1 flex-col text-black dark:text-white"
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue';
import { Editor, EditorContent } from '@tiptap/vue-3';
import StarterKit from '@tiptap/starter-kit';
import Underline from '@tiptap/extension-underline';
import Highlight from '@tiptap/extension-highlight';
import Typography from '@tiptap/extension-typography';
import AppTooltip from '@/components/app/AppTooltip.vue';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import PhArrowUpRight from '~icons/ph/arrow-up-right';
import PhTextB from '~icons/ph/text-b';
import PhTextItalic from '~icons/ph/text-italic';
import PhTextStrikethrough from '~icons/ph/text-strikethrough';
import PhTextUnderline from '~icons/ph/text-underline';
import PhTextHFour from '~icons/ph/text-h-four';
import PhTextHOne from '~icons/ph/text-h-one';
import PhTextHTwo from '~icons/ph/text-h-two';
import PhTextHThree from '~icons/ph/text-h-three';
import PhQuotes from '~icons/ph/quotes';
import PhListNumbers from '~icons/ph/list-numbers';
import PhListBullets from '~icons/ph/list-bullets';
import PhCode from '~icons/ph/code';

const heading = (level, icon) => ({
  label: `Heading ${level}`,
  icon,
  keys: ['mod', 'alt', level],
  active: ['heading', { level }],
  run: (chain) => chain.toggleHeading({ level }),
});

const TOOLS = [
  { label: 'Bold', icon: PhTextB, keys: ['mod', 'B'], active: ['bold'], run: (chain) => chain.toggleBold() },
  { label: 'Italic', icon: PhTextItalic, keys: ['mod', 'I'], active: ['italic'], run: (chain) => chain.toggleItalic() },
  { label: 'Strikethrough', icon: PhTextStrikethrough, keys: ['mod', 'shift', 'S'], active: ['strike'], run: (chain) => chain.toggleStrike() },
  { label: 'Underline', icon: PhTextUnderline, keys: ['mod', 'U'], active: ['underline'], run: (chain) => chain.toggleUnderline() },
  heading(1, PhTextHOne),
  heading(2, PhTextHTwo),
  heading(3, PhTextHThree),
  heading(4, PhTextHFour),
  { label: 'Bullet list', icon: PhListBullets, keys: ['mod', 'shift', '8'], active: ['bulletList'], run: (chain) => chain.toggleBulletList() },
  { label: 'Numbered list', icon: PhListNumbers, keys: ['mod', 'shift', '7'], active: ['orderedList'], run: (chain) => chain.toggleOrderedList() },
  { label: 'Code', icon: PhCode, keys: ['mod', 'alt', 'C'], active: ['codeBlock'], run: (chain) => chain.toggleCodeBlock() },
  { label: 'Quote', icon: PhQuotes, keys: ['mod', 'shift', 'B'], active: ['blockquote'], run: (chain) => chain.toggleBlockquote() },
];

const props = defineProps({
  modelValue: {
    type: String,
    default: '',
  },
  bookmark: {
    type: Object,
    required: true,
  },
});
const emit = defineEmits(['update:modelValue']);
const editor = ref(null);

watch(
  () => props.modelValue,
  (value) => {
    if (editor.value) {
      const isSame = editor.value.getHTML() === value;
      if (isSame) return;

      editor.value.commands.setContent(value, false);
    }
  },
);
onMounted(() => {
  editor.value = new Editor({
    extensions: [StarterKit, Underline, Highlight, Typography],
    editorProps: {
      attributes: {
        class: 'prose prose-neutral dark:prose-invert max-w-none flex-1 pb-10 text-base leading-7 focus:outline-none',
        'aria-label': 'Note',
        dir: 'auto',
      },
    },
    content: props.modelValue,
    onUpdate: () => {
      emit('update:modelValue', editor.value.getHTML());
    },
  });
});
onBeforeUnmount(() => {
  editor.value?.destroy();
});
</script>
