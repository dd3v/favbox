<template>
  <button
    :class="buttonClasses"
    :aria-label="ariaLabel"
    :title="title"
    :role="role"
    tabindex="0"
  >
    <slot />
  </button>
</template>

<script setup>
import { computed } from 'vue';

const props = defineProps({
  variant: {
    type: String,
    default: 'default',
  },
  ariaLabel: {
    type: String,
    default: undefined,
  },
  title: {
    type: String,
    default: undefined,
  },
  role: {
    type: String,
    default: 'button',
  },
});

const VARIANTS = {
  default: 'bg-black text-white hover:bg-gray-800 dark:bg-white dark:text-black dark:hover:bg-neutral-200',
  red: 'bg-red-600 text-white hover:bg-red-700',
  gray: 'bg-gray-100 text-gray-700 hover:bg-gray-200 hover:text-black dark:bg-neutral-800 dark:text-neutral-200 dark:hover:bg-neutral-700 dark:hover:text-white',
};

const buttonClasses = computed(() => [
  'block h-10 shrink-0 whitespace-nowrap rounded-xl px-4 text-ui font-medium transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-black',
  VARIANTS[props.variant] ?? VARIANTS.default,
]);
</script>
