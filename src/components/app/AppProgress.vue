<template>
  <div class="flex items-center gap-x-3">
    <div
      class="h-1.5 flex-1 overflow-hidden rounded-full bg-gray-200 dark:bg-neutral-800"
      role="progressbar"
      :aria-valuenow="progress"
      aria-valuemin="0"
      aria-valuemax="100"
      :aria-label="`Progress: ${progress}%`"
    >
      <div
        class="h-full rounded-full bg-black transition-all duration-300 ease-out dark:bg-white"
        :style="{ width: `${progress}%` }"
      />
    </div>
    <span class="w-9 shrink-0 text-right text-xs tabular-nums text-gray-600 dark:text-neutral-400">{{ progress }}%</span>
  </div>
</template>

<script setup>
defineProps({
  progress: {
    type: Number,
    default: 0,
    required: true,
  },
});
</script>
