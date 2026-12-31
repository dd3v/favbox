<template>
  <button
    v-tooltip.bottom="{ content: label }"
    type="button"
    :aria-label="label"
    class="flex size-7 items-center justify-center rounded-lg focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:focus-visible:ring-2 dark:focus-visible:ring-white"
    :class="[
      quiet
        ? 'text-gray-500 transition-colors dark:text-neutral-400'
        : 'bg-gray-100/40 shadow-md inset-ring inset-ring-white/45 ring-1 ring-black/7 backdrop-blur-md backdrop-saturate-180 transition-transform delay-100 ease-out hover:bg-gray-50/85 dark:bg-neutral-900/50 dark:inset-ring-white/15 dark:ring-0 dark:hover:bg-neutral-800/85',
      !quiet && (active ? 'text-purple-700 dark:text-purple-300' : 'text-black dark:text-white'),
      danger ? 'hover:text-red-600 dark:hover:text-red-400' : quiet && 'hover:text-black dark:hover:text-white',
    ]"
  >
    <component
      :is="icon"
      class="size-4"
      aria-hidden="true"
    />
  </button>
</template>

<script setup>
defineProps({
  icon: {
    type: [Object, Function],
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
  danger: {
    type: Boolean,
    default: false,
  },
  quiet: {
    type: Boolean,
    default: false,
  },
});
</script>
