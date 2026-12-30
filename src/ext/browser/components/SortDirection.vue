<template>
  <div class="relative">
    <button
      type="button"
      class="inline-flex size-10 items-center justify-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
      :aria-label="modelValue === 'desc' ? 'Newest first' : 'Oldest first'"
      @click="toggleSort"
    >
      <component
        :is="sortIcon"
        class="size-5"
      />
    </button>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import PhSortDown from '~icons/ph/sort-ascending';
import PhSortUp from '~icons/ph/sort-descending';

const props = defineProps({
  modelValue: {
    type: String,
    default: 'desc',
    required: true,
  },
});

const emit = defineEmits(['update:modelValue']);

const sortIcon = computed(() => (props.modelValue === 'desc'
  ? PhSortDown
  : PhSortUp));

const toggleSort = () => {
  emit('update:modelValue', props.modelValue === 'desc' ? 'asc' : 'desc');
};
</script>
