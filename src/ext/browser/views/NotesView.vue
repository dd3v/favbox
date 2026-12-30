<template>
  <div class="flex flex-col md:flex-row h-screen md:h-screen">
    <div
      class="flex w-full shrink-0 flex-col pt-3 md:h-screen md:w-72 md:pl-4 md:pr-2 lg:w-104"
    >
      <div class="relative mx-4 mb-2 shrink-0 md:mx-0">
        <PhMagnifyingGlass
          class="pointer-events-none absolute left-3 top-3 size-4 text-gray-500 dark:text-neutral-400"
          aria-hidden="true"
        />
        <input
          id="title"
          v-model="searchTerm"
          type="text"
          placeholder="Search notes"
          aria-label="Search notes"
          class="h-10 w-full rounded-xl border-0 bg-gray-100 pl-9 pr-3 text-ui text-black ring-1 ring-transparent ring-inset transition-shadow placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:ring-inset dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-neutral-700"
        >
      </div>
      <AppInfiniteScroll
        ref="scroll"
        class="h-72 overflow-y-auto overscroll-none scrollbar-gutter-stable md:-mr-2 md:h-auto md:min-h-0 md:flex-1 md:pr-0.5"
        @scroll:end="() => loadMoreBookmarks(bookmarks.length)"
      >
        <TransitionGroup
          enter-active-class="transition-opacity duration-200 ease-out"
          enter-from-class="opacity-0"
          enter-to-class="opacity-100"
          leave-active-class="transition-opacity duration-200 ease-in"
          leave-from-class="opacity-100"
          leave-to-class="opacity-0"
          move-class="transition-transform duration-200 ease-out"
          tag="ul"
          class="flex w-full cursor-pointer flex-col gap-y-1 px-4 pb-24 md:px-0 xl:pb-4"
          role="listbox"
        >
          <li
            v-for="bookmark in bookmarks"
            :key="`${bookmark.id}-${bookmark.updatedAt}`"
            role="option"
            :aria-selected="bookmark.id === currentBookmarkId"
            tabindex="0"
            class="rounded-xl focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900 dark:focus-visible:ring-white"
            @click="openEditor(bookmark)"
            @keydown.enter="openEditor(bookmark)"
          >
            <PinnedCard
              :bookmark="bookmark"
              :active="bookmark.id === currentBookmarkId"
              @open="open"
              @pin="unpin"
            />
          </li>
        </TransitionGroup>
      </AppInfiniteScroll>
    </div>
    <div class="flex h-full min-w-0 flex-1 flex-col overflow-y-auto overscroll-none scrollbar-gutter-stable pb-20 md:h-screen">
      <TextEditor
        v-if="currentBookmark"
        :key="currentBookmark.id"
        v-model="editorNotes"
        :bookmark="currentBookmark"
      />
      <div
        v-else
        class="flex flex-1 flex-col items-center justify-center p-5"
      >
        <AppSpinner v-if="loading" />
        <AppEmpty
          v-else-if="isEmpty && searchTerm"
          :icon="PhMagnifyingGlass"
          title="Nothing found"
          description="Try another word."
        />
        <AppEmpty
          v-else-if="isEmpty"
          :icon="PhNote"
          title="No notes yet"
          description="Hover over a bookmark and press the note button to keep it here."
        />
        <AppEmpty
          v-else
          :icon="PhNote"
          title="Select a bookmark"
          description="Its notes will open here."
        />
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, onMounted, watch, useTemplateRef, computed } from 'vue';
import { useDebounceFn } from '@vueuse/core';
import { notify } from 'notiwind';
import { PAGINATION_LIMIT, NOTIFICATION_DURATION } from '@/constants/app';
import BookmarkStorage from '@/storage/bookmark';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import PinnedCard from '@/ext/browser/components/card/PinnedCard.vue';
import TextEditor from '@/ext/browser/components/TextEditor.vue';
import AppEmpty from '@/components/app/AppEmpty.vue';
import AppSpinner from '@/components/app/AppSpinner.vue';
import PhNote from '~icons/ph/note';
import PhMagnifyingGlass from '~icons/ph/magnifying-glass';

const bookmarkStorage = new BookmarkStorage();
const scrollRef = useTemplateRef('scroll');

const bookmarks = ref([]);
const searchTerm = ref('');
const currentBookmarkId = ref(null);
const editorNotes = ref('');
const loading = ref(true);

const currentBookmark = computed(() => {
  if (!currentBookmarkId.value) return null;
  return bookmarks.value.find((b) => b.id === currentBookmarkId.value) || null;
});

const isEmpty = computed(() => !loading.value && bookmarks.value.length === 0);

const saveNotes = async (bookmarkId, notes) => {
  try {
    await bookmarkStorage.updateNotesById(bookmarkId, notes);

    const bookmarkIndex = bookmarks.value.findIndex((b) => b.id === bookmarkId);
    if (bookmarkIndex !== -1) {
      bookmarks.value[bookmarkIndex].notes = notes;
    }
  } catch (error) {
    console.error('Error saving notes:', error);
    notify(
      { group: 'error', text: 'Error saving notes.' },
      NOTIFICATION_DURATION,
    );
  }
};

const closeEditor = async () => {
  if (currentBookmarkId.value && editorNotes.value !== undefined) {
    await saveNotes(currentBookmarkId.value, editorNotes.value);
  }
  currentBookmarkId.value = null;
  editorNotes.value = '';
};

const loadBookmarks = async () => {
  try {
    loading.value = true;
    const newBookmarks = await bookmarkStorage.findPinned(
      0,
      PAGINATION_LIMIT,
      searchTerm.value,
    );
    bookmarks.value = newBookmarks;

    if (currentBookmarkId.value && !newBookmarks.some((b) => b.id === currentBookmarkId.value)) {
      await closeEditor();
    }
  } catch (error) {
    console.error('Error loading bookmarks:', error);
    notify(
      { group: 'error', text: 'Error loading data.' },
      NOTIFICATION_DURATION,
    );
  } finally {
    loading.value = false;
  }
};

let loadingMore = false;
const loadMoreBookmarks = async (skip) => {
  if (loadingMore) return;
  loadingMore = true;
  try {
    const newBookmarks = await bookmarkStorage.findPinned(
      skip,
      PAGINATION_LIMIT,
      searchTerm.value,
    );
    bookmarks.value.push(...newBookmarks);
  } catch (error) {
    console.error('Error loading more bookmarks:', error);
    notify(
      { group: 'error', text: 'Error loading data.' },
      NOTIFICATION_DURATION,
    );
  } finally {
    loadingMore = false;
  }
};

const performSearch = async () => {
  await loadBookmarks();
  scrollRef.value?.scrollUp();
};

const debouncedSearch = useDebounceFn(performSearch, 300);

const open = (bookmark) => {
  window.open(bookmark.url, '_blank');
};

const unpin = async (bookmark) => {
  let unpinned = false;
  try {
    await bookmarkStorage.updatePinStatusById(bookmark.id, 0);
    unpinned = true;

    if (currentBookmarkId.value === bookmark.id) {
      await closeEditor();
    }

    bookmarks.value = bookmarks.value.filter((b) => b.id !== bookmark.id);
  } catch (error) {
    console.error('Error updating pin status:', error);
    notify(
      { group: 'error', text: 'Error updating bookmark.' },
      NOTIFICATION_DURATION,
    );
  }

  if (!unpinned) return;

  try {
    const [next] = await bookmarkStorage.findPinned(bookmarks.value.length, 1, searchTerm.value);
    if (next) bookmarks.value.push(next);
  } catch (e) {
    console.error('Error loading additional bookmarks after unpin:', e);
  }
};

const openEditor = async (bookmark) => {
  const previousBookmarkId = currentBookmarkId.value;

  if (previousBookmarkId && previousBookmarkId !== bookmark.id && editorNotes.value !== undefined) {
    await saveNotes(previousBookmarkId, editorNotes.value);
  }

  currentBookmarkId.value = bookmark.id;
  editorNotes.value = bookmark.notes || '';
};

watch(searchTerm, debouncedSearch);
watch(editorNotes, (newNotes) => {
  if (!currentBookmarkId.value) return;
  if (newNotes === currentBookmark.value?.notes) return;
  saveNotes(currentBookmarkId.value, newNotes);
});

onMounted(loadBookmarks);
</script>
