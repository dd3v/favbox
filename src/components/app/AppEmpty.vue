<template>
  <div class="flex flex-1 flex-col items-center justify-center p-6 text-center">
    <div class="mb-4 flex size-14 items-center justify-center rounded-2xl bg-gray-100 text-gray-600 dark:bg-neutral-900 dark:text-neutral-300">
      <component
        :is="icon"
        class="size-7"
        aria-hidden="true"
      />
    </div>
    <h2 class="text-base font-semibold text-gray-900 dark:text-white">
      {{ title }}
    </h2>
    <p
      v-if="description"
      class="mt-1 max-w-sm text-sm text-gray-600 dark:text-neutral-400"
    >
      {{ description }}
    </p>
    <div
      v-if="$slots.default"
      class="mt-5"
    >
      <slot />
    </div>
  </div>
</template>

<script setup>
defineProps({
  icon: {
    type: [Object, Function],
    required: true,
  },
  title: {
    type: String,
    required: true,
  },
  description: {
    type: String,
    default: '',
  },
});
</script>
