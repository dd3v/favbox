<template>
  <div class="flex min-w-0 items-center gap-x-1.5 text-xs text-gray-500 dark:text-neutral-400">
    <BookmarkIcon
      v-if="largeIcon"
      :bookmark="bookmark"
      class="mr-0.5"
    />
    <BookmarkFavicon
      v-else
      :bookmark="bookmark"
      class="size-4 shrink-0 overflow-hidden rounded-sm"
    />
    <span class="truncate">{{ bookmark.domain }}</span>
    <time
      v-if="bookmark.dateAdded"
      class="ml-auto shrink-0 pl-2"
      :class="hideDateOnHover && 'transition-opacity group-hover:opacity-0 group-has-focus-visible:opacity-0'"
      :datetime="new Date(bookmark.dateAdded).toISOString()"
      :title="new Date(bookmark.dateAdded).toLocaleString()"
    >{{ formatRelativeDate(bookmark.dateAdded) }}</time>
  </div>
</template>

<script setup>
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import BookmarkIcon from '@/ext/browser/components/card/BookmarkIcon.vue';
import { formatRelativeDate } from '@/services/date';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
  hideDateOnHover: {
    type: Boolean,
    default: false,
  },
  largeIcon: {
    type: Boolean,
    default: false,
  },
});
</script>
