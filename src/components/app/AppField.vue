<template>
  <component
    :is="as"
    class="flex min-h-9 gap-x-2.5 rounded-lg border border-gray-300 bg-white px-2.5 text-ui leading-5 text-black shadow-xs transition-colors focus-within:border-gray-400 dark:border-neutral-700 dark:bg-neutral-900 dark:text-white dark:focus-within:border-neutral-500"
  >
    <component
      :is="icon"
      class="mt-2.25 size-4 shrink-0"
      aria-hidden="true"
    />
    <slot />
  </component>
</template>

<script setup>
defineProps({
  as: {
    type: String,
    default: 'div',
  },
  icon: {
    type: Object,
    required: true,
  },
});
</script>
