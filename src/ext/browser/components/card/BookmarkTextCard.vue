<template>
  <article class="relative flex h-full flex-col overflow-hidden rounded-2xl p-4 transition-colors duration-300">
    <BookmarkMeta
      :bookmark="bookmark"
      hide-date-on-hover
      large-icon
    />
    <h2
      dir="auto"
      class="mt-3 text-base font-semibold leading-snug text-black dark:text-white"
    >
      <BookmarkTitle
        :bookmark="bookmark"
        class="line-clamp-4 break-words"
      />
    </h2>
    <p
      v-if="bookmark.description"
      dir="auto"
      class="mt-1.5 line-clamp-4 break-words text-ui leading-normal text-gray-600 dark:text-neutral-300"
    >
      {{ bookmark.description }}
    </p>
    <div
      v-if="bookmark.tags?.length"
      class="mt-auto flex flex-wrap gap-x-2.5 gap-y-1 pt-3"
    >
      <AppTag
        v-for="tag in bookmark.tags"
        :key="tag"
        small
      >
        {{ tag }}
      </AppTag>
    </div>
    <a
      :href="bookmark.url"
      :aria-label="bookmark.title || bookmark.url"
      target="_blank"
      rel="noopener noreferrer"
      class="absolute inset-0 rounded-2xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900 dark:focus-visible:ring-white"
    />
  </article>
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
