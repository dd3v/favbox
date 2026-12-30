<template>
  <div class="sticky top-0 z-20 w-full bg-white/75 py-3 backdrop-blur-md dark:bg-black/70">
    <div class="w-full px-4">
      <div class="flex h-10 items-center justify-between gap-x-3 pl-2">
        <h1 class="flex items-baseline gap-x-2 text-base font-semibold text-black dark:text-white">
          {{ title }}
          <span class="text-ui font-normal text-gray-500 dark:text-neutral-400"><NumberFlow :value="total" /></span>
        </h1>
        <slot name="actions" />
      </div>
      <slot />
    </div>
  </div>
</template>

<script setup>
import NumberFlow from '@number-flow/vue';

defineProps({
  title: {
    type: String,
    required: true,
  },
  total: {
    type: Number,
    required: true,
  },
});
</script>
