<template>
  <li class="relative flex items-center gap-x-3 rounded-2xl p-2 pr-3 transition-colors hover:bg-gray-100 dark:hover:bg-neutral-900">
    <div class="flex size-9 shrink-0 items-center justify-center rounded-lg bg-gray-100 dark:bg-neutral-900">
      <BookmarkFavicon
        :bookmark="bookmark"
        class="size-5 overflow-hidden rounded-sm"
      />
    </div>
    <div class="min-w-0 flex-1">
      <h3
        dir="auto"
        class="truncate text-left text-sm font-medium text-black dark:text-white"
      >
        <a
          :href="bookmark.url"
          target="_blank"
          rel="noopener noreferrer"
          class="rounded focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-gray-900 dark:focus-visible:after:ring-white"
        ><BookmarkTitle :bookmark="bookmark" /></a>
      </h3>
      <p class="mt-0.5 truncate text-xs text-gray-500 dark:text-neutral-400">
        In {{ bookmark.folderName }}<template v-if="bookmark.dateAdded">
          · added {{ formatRelativeDate(bookmark.dateAdded) }}
        </template>
      </p>
    </div>
    <div
      v-if="bookmark.tags?.length"
      class="hidden max-w-2/5 shrink-0 gap-x-2.5 overflow-hidden md:flex"
    >
      <AppTag
        v-for="tag in bookmark.tags"
        :key="tag"
        small
      >
        {{ tag }}
      </AppTag>
    </div>
    <CardAction
      quiet
      danger
      class="relative"
      :icon="PhTrashSimple"
      label="Delete this copy"
      @click="$emit('onDelete', bookmark)"
    />
  </li>
</template>

<script setup>
import AppTag from '@/components/app/AppTag.vue';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import CardAction from '@/ext/browser/components/card/CardAction.vue';
import BookmarkTitle from '@/ext/browser/components/card/BookmarkTitle.vue';
import { formatRelativeDate } from '@/services/date';
import PhTrashSimple from '~icons/ph/trash-simple';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});
defineEmits(['onDelete']);
</script>
