<template>
  <div class="relative flex items-center gap-x-3 rounded-2xl p-2 pr-3 transition-colors hover:bg-gray-100 dark:hover:bg-neutral-900">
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
          class="rounded focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-gray-900 dark:focus-visible:after:ring-white"
        ><BookmarkTitle :bookmark="bookmark" /></a>
      </h2>
      <p
        class="mt-0.5 truncate text-xs text-gray-500 dark:text-neutral-400"
        :title="bookmark.url"
      >
        {{ bookmark.url }}
      </p>
    </div>
    <p class="max-w-1/3 shrink-0 truncate text-xs text-gray-500 dark:text-neutral-400">
      <span class="mr-1 font-medium text-red-600 dark:text-red-400">{{ bookmark.httpStatus }}</span>
      {{ STATUS_MESSAGE.get(bookmark.httpStatus) ?? 'Unknown status' }}
    </p>
    <CardAction
      quiet
      danger
      class="relative"
      :icon="PhTrashSimple"
      label="Delete"
      @click="$emit('onDelete', bookmark)"
    />
  </div>
</template>

<script setup>
import BookmarkThumb from '@/ext/browser/components/BookmarkThumb.vue';
import CardAction from '@/ext/browser/components/card/CardAction.vue';
import BookmarkTitle from '@/ext/browser/components/card/BookmarkTitle.vue';
import { STATUS_MESSAGE } from '@/constants/httpStatus';
import PhTrashSimple from '~icons/ph/trash-simple';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});
defineEmits(['onDelete']);
</script>
