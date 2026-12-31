<template>
  <AppInfiniteScroll
    ref="scroll"
    class="flex h-screen w-full flex-col overflow-y-auto overscroll-none scrollbar-gutter-stable"
    @scroll:end="() => loadMore(bookmarks.length)"
  >
    <PageHeader
      title="Broken links"
      :total="total"
    >
      <template #actions>
        <AppButton
          v-if="scanning"
          variant="gray"
          @click="stop"
        >
          Stop
        </AppButton>
        <AppButton
          v-else
          @click="scan"
        >
          Scan bookmarks
        </AppButton>
      </template>
      <AppProgress
        v-if="scanning"
        :progress="progress"
        class="mt-2 px-2"
      />
    </PageHeader>
    <div
      v-if="loading || bookmarks.length === 0"
      class="flex flex-1 flex-col items-center justify-center p-5"
    >
      <AppSpinner v-if="loading" />
      <AppEmpty
        v-else
        :icon="PhLinkBreak"
        title="No broken links"
        description="Scan your bookmarks from time to time: pages move and disappear."
      />
    </div>
    <TransitionGroup
      v-show="bookmarks.length > 0"
      enter-active-class="transition-opacity duration-200 ease-out"
      enter-from-class="opacity-0"
      enter-to-class="opacity-100"
      leave-active-class="transition-opacity duration-200 ease-in"
      leave-from-class="opacity-100"
      leave-to-class="opacity-0"
      move-class="transition-transform duration-200 ease-out"
      tag="div"
      class="grid w-full grid-cols-1 gap-x-5 gap-y-0.5 px-4 xl:grid-cols-2 3xl:grid-cols-3 pb-24"
    >
      <HealthCheckCard
        v-for="bookmark in bookmarks"
        :key="bookmark.id"
        :bookmark="bookmark"
        @on-delete="onDelete"
      />
    </TransitionGroup>
    <AppConfirmation
      ref="confirmation"
    >
      <template #title>
        Delete bookmark
      </template>
      <template #description>
        Are you sure you want to delete this bookmark? This action cannot be undone. Removing the bookmark from FavBox
        will also delete it from your browser.
      </template>
      <template #cancel>
        Cancel
      </template>
      <template #confirm>
        Delete
      </template>
    </AppConfirmation>
  </AppInfiniteScroll>
</template>

<script setup>
import { ref, onMounted, useTemplateRef, onActivated } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { notify } from 'notiwind';
import BookmarkStorage from '@/storage/bookmark';
import AppConfirmation from '@/components/app/AppConfirmation.vue';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import PageHeader from '@/ext/browser/components/PageHeader.vue';
import HealthCheckCard from '@/ext/browser/components/card/HealthCheckCard.vue';
import { HTTP_STATUS } from '@/constants/httpStatus';
import { PAGINATION_LIMIT, NOTIFICATION_DURATION } from '@/constants/app';
import { fetchUrl, fetchHead } from '@/services/httpClient';
import AppEmpty from '@/components/app/AppEmpty.vue';
import AppButton from '@/components/app/AppButton.vue';
import AppProgress from '@/components/app/AppProgress.vue';
import AppSpinner from '@/components/app/AppSpinner.vue';
import PhLinkBreak from '~icons/ph/link-break';

const bookmarkStorage = new BookmarkStorage();
const bookmarks = ref([]);
const confirmationRef = useTemplateRef('confirmation');
const scrollRef = useTemplateRef('scroll');
const total = ref(0);
const loading = ref(true);
const scanning = ref(false);
const progress = ref(0);

const httpStatuses = [
  HTTP_STATUS.NOT_FOUND,
  HTTP_STATUS.SERVICE_UNAVAILABLE,
  HTTP_STATUS.INTERNAL_SERVER_ERROR,
  HTTP_STATUS.GATEWAY_TIMEOUT,
  HTTP_STATUS.BAD_GATEWAY,
  HTTP_STATUS.WEB_SERVER_IS_DOWN,
  HTTP_STATUS.GONE,
  HTTP_STATUS.REQUEST_TIMEOUT,
];

const fillWindow = () => {
  if (bookmarks.value.length >= PAGINATION_LIMIT) scrollRef.value?.fill();
};

const scan = async () => {
  scanning.value = true;
  progress.value = 0;

  const totalBookmarks = await bookmarkStorage.total();
  if (totalBookmarks === 0) {
    scanning.value = false;
    return;
  }

  let processed = 0;
  let id = null;

  while (scanning.value) {
    const batch = await bookmarkStorage.findAfterId(id, PAGINATION_LIMIT);
    if (batch.length === 0) break;

    processed += batch.length;
    progress.value = Math.ceil((processed / totalBookmarks) * 100);

    const results = await Promise.all(
      batch.map(async (bookmark) => {
        let httpStatus = await fetchHead(bookmark.url, 15000);
        if (httpStatus === HTTP_STATUS.NOT_FOUND) {
          httpStatus = (await fetchUrl(bookmark.url, 15000)).httpStatus;
        }
        return httpStatus >= HTTP_STATUS.BAD_REQUEST || bookmark.httpStatus >= HTTP_STATUS.BAD_REQUEST
          ? { httpStatus, id: bookmark.id }
          : null;
      }),
    );

    const checked = results.filter(Boolean);
    if (checked.length) {
      await Promise.all(
        checked.map((r) => bookmarkStorage.updateHttpStatusById(r.id, r.httpStatus)),
      );
      total.value = await bookmarkStorage.getTotalByHttpStatus(httpStatuses);
      bookmarks.value = await bookmarkStorage.findByHttpStatus(httpStatuses, 0, PAGINATION_LIMIT);
    }

    id = batch[batch.length - 1].id;
  }

  if (scanning.value) {
    progress.value = 100;
  }
  scanning.value = false;
  fillWindow();
};

const stop = () => {
  scanning.value = false;
  progress.value = 0;
};

const load = async () => {
  try {
    loading.value = true;
    bookmarks.value = await bookmarkStorage.findByHttpStatus(httpStatuses, 0, PAGINATION_LIMIT);
    total.value = await bookmarkStorage.getTotalByHttpStatus(httpStatuses);
  } catch (e) {
    console.error(e);
  } finally {
    loading.value = false;
    fillWindow();
  }
};

let loadingMore = false;
const loadMore = async (skip) => {
  if (loadingMore) return;
  loadingMore = true;
  try {
    const more = await bookmarkStorage.findByHttpStatus(httpStatuses, skip, PAGINATION_LIMIT);
    if (more.length) {
      bookmarks.value.push(...more);
      fillWindow();
    }
  } catch (e) {
    console.error(e);
  } finally {
    loadingMore = false;
  }
};

const refill = useDebounceFn(() => {
  if (bookmarks.value.length < Math.min(PAGINATION_LIMIT, total.value)) loadMore(bookmarks.value.length);
}, 1000);

const onDelete = async (bookmark) => {
  if (!await confirmationRef.value.request()) return;
  try {
    await browser.bookmarks.remove(String(bookmark.id));
    bookmarks.value = bookmarks.value.filter((b) => b.id !== bookmark.id);
    total.value -= 1;
    refill();
    notify({ group: 'default', text: 'Bookmark successfully removed!' }, NOTIFICATION_DURATION);
  } catch (e) {
    console.error(e);
    notify({ group: 'error', text: 'Failed to remove bookmark. Please try again.' }, NOTIFICATION_DURATION);
  }
};

let activating = false;
onMounted(load);
onActivated(async () => {
  if (loading.value || activating) return;
  activating = true;
  try {
    total.value = await bookmarkStorage.getTotalByHttpStatus(httpStatuses);
    bookmarks.value = await bookmarkStorage.findByHttpStatus(httpStatuses, 0, Math.max(PAGINATION_LIMIT, bookmarks.value.length));
    fillWindow();
  } finally {
    activating = false;
  }
});
</script>
