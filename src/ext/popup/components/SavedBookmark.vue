<template>
  <div class="flex flex-col gap-y-3 text-ui leading-5 text-black dark:text-white">
    <p class="flex gap-x-2">
      <PhText
        class="mx-0.5 mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <span
        dir="auto"
        :title="extractTitle(bookmark.title)"
        class="line-clamp-2 min-w-0 break-words"
      >{{ extractTitle(bookmark.title) || bookmark.url }}</span>
    </p>
    <p
      v-if="folderName"
      class="flex gap-x-2"
    >
      <PhFolder
        class="mx-0.5 mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <span class="truncate">{{ folderName }}</span>
    </p>
    <div
      v-if="tags.length"
      class="flex gap-x-2"
    >
      <PhTag
        class="mx-0.5 mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <div class="-my-0.5 flex min-w-0 flex-wrap gap-1">
        <AppTag
          v-for="tag in tags"
          :key="tag"
          flat
        >
          {{ tag }}
        </AppTag>
      </div>
    </div>
    <p
      v-if="bookmark.dateAdded"
      class="flex gap-x-2"
    >
      <PhCalendar
        class="mx-0.5 mt-0.5 size-4 shrink-0"
        aria-hidden="true"
      />
      <span>Added <time
        :datetime="new Date(bookmark.dateAdded).toISOString()"
        :title="new Date(bookmark.dateAdded).toLocaleString()"
      >{{ formatRelativeDate(bookmark.dateAdded) }}</time></span>
    </p>
    <AppButton
      type="button"
      class="mt-1 rounded-lg!"
      @click="$emit('open')"
    >
      View in FavBox
    </AppButton>
  </div>
</template>

<script setup>
import { computed } from 'vue';
import AppButton from '@/components/app/AppButton.vue';
import AppTag from '@/components/app/AppTag.vue';
import { formatRelativeDate } from '@/services/date';
import { extractTags, extractTitle } from '@/services/tags';
import PhCalendar from '~icons/ph/calendar-blank';
import PhFolder from '~icons/ph/folder-simple';
import PhTag from '~icons/ph/tag';
import PhText from '~icons/ph/text-t';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
  folderName: {
    type: String,
    default: '',
  },
});
defineEmits(['open']);

const tags = computed(() => extractTags(props.bookmark.title));
</script>
