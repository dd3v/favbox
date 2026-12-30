<template>
  <div class="flex w-96 flex-col gap-y-4 bg-white p-5 pt-4 font-sans dark:bg-black">
    <header class="flex items-center justify-between">
      <h1 class="flex items-center gap-x-1.5 text-base font-semibold text-black dark:text-white">
        <PhBookmarkSimpleFill
          class="-ml-1 size-5"
          aria-hidden="true"
        />
        {{ savedBookmark ? 'Already in your bookmarks' : 'New bookmark' }}
      </h1>
      <button
        type="button"
        class="-mr-2 flex h-7 items-center gap-x-1 rounded-lg px-2 text-xs text-gray-500 transition-colors hover:bg-gray-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
        @click="openApp"
      >
        Open FavBox
        <PhArrowUpRight
          class="size-3"
          aria-hidden="true"
        />
      </button>
    </header>
    <SavedBookmark
      v-if="savedBookmark"
      :bookmark="savedBookmark"
      :folder-name="folderName"
      @open="openAppWithBookmark"
    />
    <template v-else>
      <p
        v-if="errorMessage"
        role="alert"
        class="flex gap-x-2 rounded-xl bg-red-50 px-3 py-2.5 text-ui text-red-700 dark:bg-red-950/60 dark:text-red-300"
      >
        <PhWarningCircle
          class="mt-0.5 size-4 shrink-0"
          aria-hidden="true"
        />
        {{ errorMessage }}
      </p>
      <BookmarkForm
        :title="tab.title"
        :url="tab.url"
        :folders="folders"
        :tags="tags"
        @submit="handleSubmit"
      />
    </template>
  </div>
</template>

<script setup>
import { ref } from 'vue';
import '@/composables/useAppSettings';
import BookmarkForm from '@/ext/popup/components/BookmarkForm.vue';
import SavedBookmark from '@/ext/popup/components/SavedBookmark.vue';
import { getFolderTree, getFoldersMap } from '@/services/browserBookmarks';
import BookmarkStorage from '@/storage/bookmark';
import PhArrowUpRight from '~icons/ph/arrow-up-right';
import PhBookmarkSimpleFill from '~icons/ph/bookmark-simple-fill';
import PhWarningCircle from '~icons/ph/warning-circle';

const tags = await (new BookmarkStorage()).getTags();
const folders = await getFolderTree();
const [tab] = await browser.tabs.query({ active: true, currentWindow: true });
const savedBookmark = ref(null);
const folderName = ref('');
const errorMessage = ref('');

try {
  const [firstBookmark] = await browser.bookmarks.search({ url: tab.url });
  if (firstBookmark) {
    folderName.value = (await getFoldersMap()).get(firstBookmark.parentId) ?? '';
    savedBookmark.value = firstBookmark;
  }
} catch (e) {
  console.error(e);
}

const handleSubmit = async (data) => {
  try {
    errorMessage.value = '';
    await browser.bookmarks.create({
      title: data.title,
      parentId: data.parentId,
      url: data.url,
    });
    window.close();
  } catch (e) {
    errorMessage.value = "The bookmark was not saved. Try again, or use your browser's own bookmark button.";
    console.error(e);
  }
};

const openApp = () => {
  browser.tabs.create({ url: '/ext/browser/index.html', index: tab.index + 1 });
  window.close();
};

const openAppWithBookmark = () => {
  const url = `/ext/browser/index.html#/bookmarks/${savedBookmark.value.id}`;
  browser.tabs.create({ url, index: tab.index + 1 });
  window.close();
};
</script>
