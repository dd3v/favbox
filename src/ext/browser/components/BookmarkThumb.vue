<template>
  <div class="relative flex h-11 w-18 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-gray-100 after:absolute after:inset-0 after:rounded-lg after:ring-1 after:ring-inset after:ring-black/5 dark:bg-neutral-900 dark:after:ring-white/10">
    <img
      v-if="hasCover"
      :src="String(bookmark.image)"
      alt=""
      class="size-full object-cover"
      @load="onLoad"
      @error="reject"
    >
    <BookmarkFavicon
      v-else
      :bookmark="bookmark"
      class="size-5 overflow-hidden rounded-sm"
    />
  </div>
</template>

<script setup>
import useCover from '@/composables/useCover';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});

const { hasCover, reject, onLoad } = useCover(props);
</script>
