<template>
  <span
    v-if="isAddress"
    class="block truncate text-ui font-normal text-gray-500 dark:text-neutral-400"
  >{{ address }}</span>
  <span
    v-else
    v-bind="$attrs"
  >{{ bookmark.title }}</span>
</template>

<script setup>
import { computed } from 'vue';

defineOptions({ inheritAttrs: false });
const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});

const isAddress = computed(() => !props.bookmark.title || /^https?:\/\/\S+$/.test(props.bookmark.title));
const address = computed(() => (props.bookmark.title || props.bookmark.url)
  .replace(/^https?:\/\/(www\.)?/, '')
  .replace(/\/$/, ''));
</script>
