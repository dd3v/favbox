<template>
  <div class="group relative overflow-hidden rounded-2xl transition-colors hover:bg-gray-100 dark:hover:bg-neutral-900">
    <template v-if="hasCover">
      <BookmarkCover
        :bookmark="bookmark"
        fixed
        @load="onLoad"
        @error="reject"
      />
      <BookmarkText :bookmark="bookmark" />
    </template>
    <BookmarkTextCard
      v-else
      :bookmark="bookmark"
      class="bg-gray-100 group-hover:bg-gray-200/60 dark:bg-neutral-900 dark:group-hover:bg-neutral-800"
    />
    <slot name="actions" />
  </div>
</template>

<script setup>
import useCover from '@/composables/useCover';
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
