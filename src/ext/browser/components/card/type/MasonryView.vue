<template>
  <div class="group relative mb-5">
    <div
      class="relative overflow-hidden rounded-2xl transition duration-200 ease-out group-hover:-translate-y-0.5 group-hover:shadow-lg"
      :class="hasCover
        ? 'dark:group-hover:bg-neutral-900'
        : 'bg-gray-100 dark:bg-neutral-900 dark:group-hover:bg-neutral-800'"
    >
      <template v-if="hasCover">
        <BookmarkCover
          :bookmark="bookmark"
          @load="onLoad"
          @error="reject"
        />
        <BookmarkText :bookmark="bookmark" />
      </template>
      <template v-else>
        <BookmarkFavicon
          :bookmark="bookmark"
          class="pointer-events-none absolute inset-0 scale-150 opacity-10 blur-xl saturate-200"
          aria-hidden="true"
        />
        <BookmarkTextCard :bookmark="bookmark" />
      </template>
      <slot name="actions" />
    </div>
  </div>
</template>

<script setup>
import useCover from '@/composables/useCover';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import BookmarkCover from '@/ext/browser/components/card/BookmarkCover.vue';
import BookmarkText from '@/ext/browser/components/card/BookmarkText.vue';
import BookmarkTextCard from '@/ext/browser/components/card/BookmarkTextCard.vue';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});

const { hasCover, reject, onLoad } = useCover(props);
</script>
