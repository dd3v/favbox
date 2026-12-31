<template>
  <div class="h-screen w-full flex flex-col">
    <AppInfiniteScroll
      class="flex flex-1 flex-col overflow-y-auto overscroll-none scrollbar-gutter-stable"
      @scroll:end="loadMore"
    >
      <PageHeader
        title="Duplicates"
        :total="total"
      />
      <div
        v-if="loading || groups.length === 0"
        class="flex flex-1 flex-col items-center justify-center p-5"
      >
        <AppSpinner v-if="loading" />
        <AppEmpty
          v-else
          :icon="PhCopy"
          title="No duplicates"
          description="Every bookmark leads to its own page."
        />
      </div>
      <TransitionGroup
        v-show="groups.length > 0"
        enter-active-class="transition-opacity duration-200 ease-out"
        enter-from-class="opacity-0"
        enter-to-class="opacity-100"
        leave-active-class="transition-opacity duration-200 ease-in"
        leave-from-class="opacity-100"
        leave-to-class="opacity-0"
        move-class="transition-transform duration-200 ease-out"
        tag="div"
        class="grid w-full grid-cols-1 items-start gap-x-5 gap-y-7 px-4 pt-2 xl:grid-cols-2 3xl:grid-cols-3 pb-24"
      >
        <section
          v-for="group in groups"
          :key="group.url"
        >
          <h2 class="flex items-baseline gap-x-2 px-2 pb-1 text-ui">
            <span class="shrink-0 font-medium text-black dark:text-white">{{ group.bookmarks.length }} copies</span>
            <span
              class="truncate text-xs text-gray-500 dark:text-neutral-400"
              :title="group.url"
            >{{ group.url }}</span>
          </h2>
          <ul>
            <DuplicateCard
              v-for="bookmark in group.bookmarks"
              :key="bookmark.id"
              :bookmark="bookmark"
              @onDelete="onDelete"
            />
          </ul>
        </section>
      </TransitionGroup>
    </AppInfiniteScroll>
    <AppConfirmation
      ref="confirmation"
    >
      <template #title>
        Delete this copy?
      </template>
      <template #description>
        Only this copy will be deleted, the others stay. It will also disappear from your browser. This cannot be undone.
      </template>
      <template #cancel>
        Cancel
      </template>
      <template #confirm>
        Delete
      </template>
    </AppConfirmation>
  </div>
</template>

<script setup>
import { ref, onMounted, useTemplateRef } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { notify } from 'notiwind';
import { PAGINATION_LIMIT, NOTIFICATION_DURATION } from '@/constants/app';
import BookmarkStorage from '@/storage/bookmark';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import AppSpinner from '@/components/app/AppSpinner.vue';
import AppEmpty from '@/components/app/AppEmpty.vue';
import PageHeader from '@/ext/browser/components/PageHeader.vue';
import DuplicateCard from '@/ext/browser/components/card/DuplicateCard.vue';
import AppConfirmation from '@/components/app/AppConfirmation.vue';
import PhCopy from '~icons/ph/copy';

const bookmarkStorage = new BookmarkStorage();

const loading = ref(true);
const groups = ref([]);
const total = ref(0);
const confirmationRef = useTemplateRef('confirmation');

const load = async () => {
  try {
    loading.value = true;
    const result = await bookmarkStorage.getDuplicatesGrouped(0, PAGINATION_LIMIT);
    groups.value = result.groups;
    total.value = result.total;
  } catch (error) {
    console.error('Error loading duplicates:', error);
    notify({ group: 'error', text: 'Error loading duplicates' }, NOTIFICATION_DURATION);
  } finally {
    loading.value = false;
  }
};

let loadingMore = false;
const loadMore = async () => {
  if (loadingMore) return;
  loadingMore = true;
  try {
    const offset = groups.value.length;
    const more = await bookmarkStorage.getDuplicatesGrouped(offset, PAGINATION_LIMIT);
    if (offset === groups.value.length) groups.value.push(...more.groups);
  } catch (error) {
    console.error('Error loading more duplicates:', error);
  } finally {
    loadingMore = false;
  }
};

const refill = useDebounceFn(() => {
  if (groups.value.length < Math.min(PAGINATION_LIMIT, total.value)) loadMore();
}, 1000);

const findBookmarkInGroups = (bookmarkId) => {
  for (let i = 0; i < groups.value.length; i++) {
    const group = groups.value[i];
    const bookmarkIndex = group.bookmarks.findIndex((b) => b.id === bookmarkId);
    if (bookmarkIndex !== -1) {
      return { groupIndex: i, bookmarkIndex };
    }
  }
  return null;
};

const removeBookmarkFromGroup = (groupIndex, bookmarkIndex) => {
  const group = groups.value[groupIndex];
  group.bookmarks.splice(bookmarkIndex, 1);

  if (group.bookmarks.length <= 1) {
    groups.value.splice(groupIndex, 1);
    total.value -= 1;
  }
};

const onDelete = async (bookmark) => {
  if (!await confirmationRef.value.request()) return;

  try {
    await browser.bookmarks.remove(String(bookmark.id));

    const location = findBookmarkInGroups(bookmark.id);
    if (!location) return;

    removeBookmarkFromGroup(location.groupIndex, location.bookmarkIndex);
    refill();
    notify({ group: 'default', text: 'Bookmark deleted.' }, NOTIFICATION_DURATION);
  } catch (error) {
    console.error('Error deleting bookmark:', error);
    notify({ group: 'error', text: 'Error deleting bookmark' }, NOTIFICATION_DURATION);
  }
};

onMounted(load);
</script>
