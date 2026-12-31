<template>
  <label
    :for="inputId"
    class="relative flex h-8 w-full cursor-pointer items-center gap-x-2 rounded-lg px-2 text-ui text-gray-700 transition-colors hover:bg-gray-100 has-checked:bg-gray-200/60 has-checked:text-black has-focus-visible:ring-2 has-focus-visible:ring-gray-900 dark:text-neutral-300 dark:hover:bg-neutral-800 dark:has-checked:bg-neutral-800 dark:has-checked:text-white dark:has-focus-visible:ring-white"
  >
    <input
      :id="inputId"
      v-model="model"
      type="radio"
      :name="name"
      :value="value"
      class="peer sr-only"
    >
    <span class="truncate">{{ label }}</span>
    <PhCheck
      class="ml-auto hidden size-3.5 shrink-0 peer-checked:block"
      aria-hidden="true"
    />
  </label>
</template>
<script setup>
import { useId } from 'vue';
import PhCheck from '~icons/ph/check-bold';

const model = defineModel({ type: String, required: true });
defineProps({
  value: {
    type: String,
    required: true,
  },
  label: {
    type: String,
    required: true,
  },
  name: {
    type: String,
    required: true,
  },
});

const inputId = useId();
</script>
