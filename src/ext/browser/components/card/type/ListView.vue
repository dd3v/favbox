<template>
  <div class="group relative flex items-center gap-x-3 overflow-hidden rounded-2xl p-2 pr-4 transition-colors hover:bg-gray-100 dark:hover:bg-neutral-900">
    <BookmarkThumb :bookmark="bookmark" />
    <div class="min-w-0 flex-1">
      <h2
        dir="auto"
        class="truncate text-left text-sm font-medium text-black dark:text-white"
      >
        <a
          :href="bookmark.url"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-gray-900 dark:focus-visible:after:ring-white"
        ><BookmarkTitle :bookmark="bookmark" /></a>
      </h2>
      <p class="mt-0.5 flex gap-x-1 overflow-hidden text-xs text-gray-500 dark:text-neutral-400">
        <span class="shrink-0">{{ bookmark.domain }}</span>
        <template v-if="bookmark.description">
          ·
          <span
            dir="auto"
            class="truncate"
          >{{ bookmark.description }}</span>
        </template>
      </p>
    </div>
    <div
      v-if="bookmark.tags?.length"
      class="hidden max-w-1/3 shrink-0 gap-x-2.5 overflow-hidden lg:flex"
    >
      <AppTag
        v-for="tag in bookmark.tags"
        :key="tag"
        small
      >
        {{ tag }}
      </AppTag>
    </div>
    <div class="w-24 shrink-0 text-right text-xs text-gray-500 transition-opacity group-hover:opacity-0 group-has-focus-visible:opacity-0 dark:text-neutral-400">
      <time
        v-if="bookmark.dateAdded"
        :datetime="new Date(bookmark.dateAdded).toISOString()"
      >{{ formatRelativeDate(bookmark.dateAdded) }}</time>
    </div>
    <slot name="actions" />
  </div>
</template>

<script setup>
import AppTag from '@/components/app/AppTag.vue';
import BookmarkThumb from '@/ext/browser/components/BookmarkThumb.vue';
import BookmarkTitle from '@/ext/browser/components/card/BookmarkTitle.vue';
import { formatRelativeDate } from '@/services/date';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});
</script>
