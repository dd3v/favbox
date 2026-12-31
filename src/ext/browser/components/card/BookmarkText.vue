<template>
  <div class="px-3 pb-3 pt-2.5">
    <h2
      dir="auto"
      class="text-sm font-medium leading-snug text-black dark:text-white"
    >
      <a
        :href="bookmark.url"
        target="_blank"
        rel="noopener noreferrer"
        class="rounded focus:outline-none after:absolute after:inset-0 after:rounded-2xl focus-visible:after:ring-2 focus-visible:after:ring-inset focus-visible:after:ring-gray-900 dark:focus-visible:after:ring-white"
      ><BookmarkTitle
        :bookmark="bookmark"
        class="line-clamp-2 break-words"
      /></a>
    </h2>
    <BookmarkMeta
      :bookmark="bookmark"
      class="mt-1.5"
    />
    <div
      v-if="bookmark.tags?.length"
      class="mt-1.5 flex flex-wrap gap-x-2.5 gap-y-1"
    >
      <AppTag
        v-for="tag in bookmark.tags"
        :key="tag"
        small
      >
        {{ tag }}
      </AppTag>
    </div>
  </div>
</template>

<script setup>
import AppTag from '@/components/app/AppTag.vue';
import BookmarkMeta from '@/ext/browser/components/BookmarkMeta.vue';
import BookmarkTitle from '@/ext/browser/components/card/BookmarkTitle.vue';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});
</script>
