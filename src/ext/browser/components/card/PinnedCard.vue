<template>
  <div
    class="w-full rounded-xl px-3 py-2.5 transition-colors"
    :class="active ? 'bg-gray-200/60 dark:bg-neutral-800' : 'hover:bg-gray-100 dark:hover:bg-neutral-900'"
  >
    <div class="flex items-center gap-x-2">
      <h2
        dir="auto"
        class="min-w-0 flex-1 truncate text-ui font-medium text-black dark:text-white"
      >
        <BookmarkTitle :bookmark="bookmark" />
      </h2>
      <div
        class="-my-1 -mr-1.5 flex shrink-0"
        @keydown.enter.stop
      >
        <CardAction
          quiet
          :icon="PhPushPinSlash"
          label="Unpin bookmark"
          @click.stop="$emit('pin', bookmark)"
        />
        <CardAction
          quiet
          :icon="PhArrowSquareOut"
          label="Open bookmark"
          @click.stop="$emit('open', bookmark)"
        />
      </div>
    </div>
    <p
      dir="auto"
      class="mt-0.5 line-clamp-2 break-words text-ui text-gray-600 dark:text-neutral-300"
    >
      {{ noteText || 'Empty note' }}
    </p>
    <div class="mt-2 flex items-center gap-x-1.5 text-xs text-gray-500 dark:text-neutral-400">
      <BookmarkFavicon
        :bookmark="bookmark"
        class="size-4 shrink-0 overflow-hidden rounded-sm"
      />
      <span class="truncate">{{ bookmark.domain }}</span>
      <time
        v-if="bookmark.updatedAt"
        class="ml-auto shrink-0 pl-2"
        :datetime="new Date(bookmark.updatedAt).toISOString()"
        :title="`Last updated: ${new Date(bookmark.updatedAt).toLocaleString()}`"
      >{{ formatRelativeDate(bookmark.updatedAt) }}</time>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import BookmarkFavicon from '@/ext/browser/components/BookmarkFavicon.vue';
import CardAction from '@/ext/browser/components/card/CardAction.vue';
import BookmarkTitle from '@/ext/browser/components/card/BookmarkTitle.vue';
import getNoteText from '@/services/noteText';
import { formatRelativeDate } from '@/services/date';
import PhPushPinSlash from '~icons/ph/push-pin-slash';
import PhArrowSquareOut from '~icons/ph/arrow-square-out';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
  active: {
    type: Boolean,
    default: false,
  },
});

defineEmits(['open', 'pin']);

const noteText = computed(() => getNoteText(props.bookmark.notes));
</script>
