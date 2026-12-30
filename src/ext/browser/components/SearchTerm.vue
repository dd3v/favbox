<template>
  <div
    class="flex h-10 w-full items-center gap-x-1.5 rounded-xl bg-gray-100 px-1.5 ring-1 ring-transparent ring-inset inset-shadow-sm transition-shadow focus-within:ring-gray-300 dark:bg-neutral-900 dark:text-white dark:inset-shadow-black/35 dark:focus-within:ring-neutral-700"
  >
    <div class="flex h-full min-w-0 flex-1 items-center gap-x-1.5 overflow-x-auto px-px scrollbar-none">
      <ul
        v-if="modelValue.length"
        class="flex items-center gap-x-1.5 whitespace-nowrap"
      >
        <li
          v-for="tag in modelValue"
          :key="`${tag.key}:${tag.value}`"
          class="flex"
        >
          <AppTag
            closable
            :kind="tag.key"
            class="transition duration-200 starting:translate-y-px starting:shadow-none"
            @on-close="onClose(tag.key, tag.value)"
          >
            {{ tag.label || tag.value }}
          </AppTag>
        </li>
      </ul>
      <div
        class="flex h-7 min-w-max flex-1 items-center gap-x-1.5 pl-2"
      >
        <component
          :is="draft.icon"
          v-if="!modelValue.length"
          class="size-3.5 shrink-0"
          :class="term ? draft.color : 'text-gray-500 dark:text-neutral-400'"
          aria-hidden="true"
        />
        <input
          ref="inputRef"
          v-model="term"
          name="term"
          type="text"
          aria-label="Search"
          autocomplete="off"
          autocorrect="off"
          spellcheck="false"
          :placeholder="placeholder"
          class="min-w-0 flex-1 appearance-none border-0 bg-transparent p-0 text-ui text-gray-800 placeholder:text-gray-500 focus:outline-none focus:ring-0 dark:text-neutral-100 dark:placeholder:text-neutral-400"
          @keydown.enter="add"
          @keydown.tab.exact="addByTab"
          @keydown.delete="removeLast"
        >
      </div>
    </div>
    <AppTooltip
      label="Quick search"
      :keys="['alt', 'K']"
      class="shrink-0"
    >
      <button
        type="button"
        aria-label="Quick search"
        aria-keyshortcuts="Alt+K"
        class="flex size-7 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-black/5 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
        @click="handleCommandPallete"
      >
        <PhLightning
          class="size-4"
          aria-hidden="true"
        />
      </button>
    </AppTooltip>
    <CommandPalette
      ref="cmd"
      @on-visibility-toggle="cmdToggle"
      @on-selected="emit('update:modelValue', [...modelValue, ...$event.filter(n => !modelValue.some(e => e.key === n.key && e.value === n.value))])"
    />
  </div>
</template>

<script setup>
import { computed, ref } from 'vue';
import AppTag from '@/components/app/AppTag.vue';
import AppTooltip from '@/components/app/AppTooltip.vue';
import CommandPalette from '@/ext/browser/components/CommandPalette.vue';
import { getCriterion } from '@/constants/criteria';

import PhLightning from '~icons/ph/lightning';

const props = defineProps({
  placeholder: {
    type: String,
    default: 'Search: tag:important domain:example.com',
  },
  modelValue: {
    type: Array,
    default: () => [],
  },
});

const term = ref('');
const inputRef = ref(null);
const cmd = ref(null);
const emit = defineEmits(['update:modelValue']);

const VALID_KEYS = ['tag', 'keyword', 'domain', 'folder', 'id'];

const draft = computed(() => {
  const [key, value] = term.value.split(':');
  return getCriterion(value !== undefined && VALID_KEYS.includes(key) ? key : 'term');
});

const removeLast = (event) => {
  if (term.value || event.isComposing) return;
  emit('update:modelValue', props.modelValue.slice(0, -1));
};

const add = (event) => {
  if (!term.value || event.isComposing) return;
  const [key, value] = term.value.split(':');

  if (VALID_KEYS.includes(key) && value) {
    emit('update:modelValue', [...props.modelValue, { key, value }]);
  } else {
    const updatedValue = props.modelValue.filter((item) => item.key !== 'term');
    updatedValue.push({ key: 'term', value: term.value });
    emit('update:modelValue', updatedValue);
  }
  term.value = '';
};

const addByTab = (event) => {
  if (!term.value) return;
  event.preventDefault();
  add(event);
};

const focus = () => { inputRef.value.focus(); };
const handleCommandPallete = () => { cmd.value.toggle(); };

const onClose = (key, value) => {
  const data = props.modelValue.filter((item) => !(item.key === key && item.value === value));
  emit('update:modelValue', data);
};

const cmdToggle = (status) => {
  if (status === false) {
    setTimeout(() => focus(), 500);
  }
};

defineExpose({ focus });
</script>
