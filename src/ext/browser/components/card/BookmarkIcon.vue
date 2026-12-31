<template>
  <div class="size-6 shrink-0 overflow-hidden rounded-md">
    <img
      v-if="bookmark.image"
      v-show="hasLargeIcon"
      :src="bookmark.image"
      alt=""
      class="size-full object-cover"
      @load="onLoad"
    >
    <BookmarkFavicon
      v-if="!hasLargeIcon"
      :bookmark="bookmark"
      class="size-full"
    />
  </div>
</template>

<script setup>
import { ref } from 'vue';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import { isLogoSize } from '@/services/cover';

const MIN_SIZE = 80;

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});

const hasLargeIcon = ref(false);
const onLoad = ({ target: { naturalWidth, naturalHeight } }) => {
  hasLargeIcon.value = naturalWidth >= MIN_SIZE && isLogoSize(naturalWidth, naturalHeight);
};
</script>
