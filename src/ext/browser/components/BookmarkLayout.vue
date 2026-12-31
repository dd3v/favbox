<template>
  <div
    v-if="displayType === 'masonry'"
    class="flex gap-x-5 transition-opacity duration-300 ease-out starting:opacity-30"
  >
    <div
      v-for="(column, index) in columns"
      :key="index"
      class="min-w-0 flex-1"
    >
      <slot
        v-for="bookmark in column"
        :key="bookmark.id"
        :bookmark="bookmark"
      />
    </div>
  </div>
  <div
    v-else
    :key="displayType"
    class="transition-opacity duration-300 ease-out starting:opacity-30"
    :class="displayType === 'card' ? 'grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 2xl:grid-cols-5' : 'flex flex-col gap-0.5'"
  >
    <slot
      v-for="bookmark in bookmarks"
      :key="bookmark.id"
      :bookmark="bookmark"
    />
  </div>
</template>

<script setup>
import { computed } from 'vue';
import { useWindowSize } from '@vueuse/core';

const props = defineProps({
  bookmarks: {
    type: Array,
    required: true,
  },
  displayType: {
    type: String,
    required: true,
    validator: (value) => ['masonry', 'card', 'list'].includes(value),
  },
});

const COLUMNS = [[576, 1], [768, 2], [992, 3], [1920, 4], [2560, 7], [3840, 10]];
const MAX_COLUMNS = 12;

const { width } = useWindowSize();
const columnCount = computed(() => COLUMNS.find(([maxWidth]) => width.value <= maxWidth)?.[1] ?? MAX_COLUMNS);
const columns = computed(() => Array.from({ length: columnCount.value }, (_, column) => (
  props.bookmarks.filter((_bookmark, index) => index % columnCount.value === column))));
</script>
