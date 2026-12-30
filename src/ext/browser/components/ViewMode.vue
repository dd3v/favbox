<template>
  <RadioGroup
    v-model="view"
    class="relative flex h-10 items-center rounded-xl bg-gray-100 p-1 dark:bg-neutral-900"
  >
    <span
      class="absolute left-1 top-1 h-8 w-9 rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-neutral-700/70"
      :class="POSITIONS[view]"
    />
    <RadioGroupLabel class="sr-only">
      Display mode
    </RadioGroupLabel>
    <RadioGroupOption
      v-for="option in options"
      :key="option.value"
      v-slot="{ checked }"
      :value="option.value"
      class="relative cursor-pointer rounded-lg focus:outline-none focus-visible:ring-gray-900 in-data-headlessui-focus-visible:focus-visible:ring-2 dark:focus-visible:ring-white"
    >
      <span
        v-tooltip.bottom="{ content: option.label }"
        class="flex h-8 w-9 items-center justify-center transition-colors duration-300"
        :class="checked ? 'text-black dark:text-white' : 'text-gray-500 hover:text-black dark:text-neutral-400 dark:hover:text-white'"
      >
        <component
          :is="option.icon"
          class="size-4.5"
          aria-hidden="true"
        />
        <span class="sr-only">{{ option.label }}</span>
      </span>
    </RadioGroupOption>
  </RadioGroup>
</template>
<script setup>
import { RadioGroup, RadioGroupLabel, RadioGroupOption } from '@headlessui/vue';
import PhLayout from '~icons/ph/layout';
import PhRows from '~icons/ph/rows';
import PhSquaresFour from '~icons/ph/squares-four';

const view = defineModel({ type: String, default: 'masonry' });

const POSITIONS = { masonry: 'translate-x-0', card: 'translate-x-9', list: 'translate-x-18' };

const options = [
  { value: 'masonry', label: 'Gallery', icon: PhLayout },
  { value: 'card', label: 'Cards', icon: PhSquaresFour },
  { value: 'list', label: 'List', icon: PhRows },
];
</script>
