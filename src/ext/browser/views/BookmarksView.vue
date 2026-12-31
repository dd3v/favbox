<template>
  <div class="flex w-full overflow-y-hidden">
    <!-- Sidebar with Tailwind responsive classes -->
    <div class="hidden w-68 shrink-0 pl-4 md:block">
      <div class="flex h-screen w-full flex-col pr-2 pt-3">
        <TabGroup>
          <TabList
            v-slot="{ selectedIndex }"
            class="relative mb-2 flex h-10 shrink-0 rounded-xl bg-gray-100 p-1 dark:bg-neutral-900"
          >
            <span
              class="absolute inset-y-1 left-1 right-1/2 rounded-lg bg-white shadow-sm transition-transform duration-300 ease-out motion-reduce:transition-none dark:bg-neutral-700/70"
              :class="{ 'translate-x-full': selectedIndex === 1 }"
            />
            <Tab
              v-for="name in ['Filters', 'Folders']"
              :key="name"
              class="relative w-full rounded-lg text-ui font-medium text-gray-500 transition-colors duration-300 hover:text-black focus:outline-none focus-visible:ring-gray-900 in-data-headlessui-focus-visible:focus-visible:ring-2 aria-selected:text-black dark:text-neutral-400 dark:hover:text-white dark:focus-visible:ring-white dark:aria-selected:text-white"
            >
              {{ name }}
            </Tab>
          </TabList>

          <TabPanels class="-mr-2 flex-1 overflow-hidden">
            <TabPanel
              :tab-index="-1"
              class="flex h-full flex-col transition-opacity duration-200 ease-out starting:opacity-0"
            >
              <AttributeList
                v-model="bookmarksQuery"
                v-model:sort="attributesSort"
                v-model:term="attributesTerm"
                :includes="attributesIncludes"
                :items="attributesList"
                @paginate="skip => loadAttributes({ skip, append: true })"
              />
            </TabPanel>

            <TabPanel
              :tab-index="-1"
              class="h-full overflow-hidden transition-opacity duration-200 ease-out starting:opacity-0"
            >
              <FolderTree
                v-model="bookmarksQuery"
                :folders="folderTree"
              />
            </TabPanel>
          </TabPanels>
        </TabGroup>
      </div>
    </div>

    <AppInfiniteScroll
      ref="scroll"
      class="flex h-screen w-full flex-col overflow-y-auto overscroll-none scrollbar-gutter-stable"
      @scroll:end="loadMore"
      @scroll.passive="onScroll"
    >
      <div class="sticky top-0 z-20 flex w-full items-center gap-2 bg-white/75 px-4 py-3 backdrop-blur-md dark:bg-black/70">
        <SearchTerm
          ref="search"
          v-model="bookmarksQuery"
          :placeholder="bookmarksTotalPlaceholder"
          class="flex-1 min-w-0"
        />
        <div class="flex shrink-0 gap-x-2">
          <ViewMode
            :model-value="viewMode"
            @update:model-value="switchView"
          />
          <SortDirection
            v-model="bookmarksSort"
            v-tooltip.bottom="{ content: bookmarksSort === 'desc' ? 'Newest first' : 'Oldest first' }"
          />
          <DatePicker v-model="selectedDate" />
        </div>
      </div>
      <div
        v-if="loading"
        class="flex flex-1 flex-col items-center justify-center p-5"
      >
        <AppSpinner class="size-12" />
      </div>
      <AppEmpty
        v-else-if="bookmarksIsEmpty && bookmarksQuery.length"
        :icon="PhMagnifyingGlass"
        title="Nothing found"
        description="Try another word or remove one of the filters."
      >
        <AppButton
          title="Clear filters"
          aria-label="Clear filters"
          @click="bookmarksQuery = []"
        >
          Clear filters
        </AppButton>
      </AppEmpty>
      <AppEmpty
        v-else-if="bookmarksIsEmpty"
        :icon="PhBookmarkSimple"
        title="No bookmarks yet"
        description="Save any page in your browser, and it will appear here."
      />
      <BookmarkLayout
        v-if="!loading"
        class="px-4 pb-24"
        :bookmarks="bookmarksList"
        :display-type="viewMode"
      >
        <template #default="{ bookmark }">
          <BookmarkCard
            :data-id="bookmark.id"
            :display-type="viewMode"
            :bookmark="bookmark"
            class="scroll-mt-16"
            @on-remove="handleRemove"
            @on-edit="handleEdit"
            @on-pin="handlePin"
          />
        </template>
      </BookmarkLayout>
    </AppInfiniteScroll>

    <AppDrawer ref="drawer">
      <template #title>
        Edit Bookmark
      </template>
      <template #content>
        <BookmarkForm
          :bookmark="bookmarksEditState.bookmark"
          :folders="bookmarksEditState.folders"
          :tags="bookmarksEditState.tags"
          class="w-full"
          @on-submit="handleSubmit"
        />
      </template>
    </AppDrawer>
    <BookmarksSync @on-sync="refresh" />
    <AppConfirmation
      ref="deleteConfirmation"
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
  </div>
</template>

<script setup>
import {
  nextTick, reactive, ref, onMounted, onUnmounted, computed, useTemplateRef, watch,
} from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { notify } from 'notiwind';
import { useDebounceFn, useEventListener, useStorage } from '@vueuse/core';
import { PAGINATION_LIMIT, NOTIFICATION_DURATION } from '@/constants/app';
import { TabGroup, TabList, Tab, TabPanels, TabPanel } from '@headlessui/vue';
import AppButton from '@/components/app/AppButton.vue';
import AppDrawer from '@/components/app/AppDrawer.vue';
import AppEmpty from '@/components/app/AppEmpty.vue';
import AppSpinner from '@/components/app/AppSpinner.vue';
import AttributeList from '@/ext/browser/components/AttributeList.vue';
import FolderTree from '@/ext/browser/components/FolderTree.vue';
import BookmarkStorage from '@/storage/bookmark';
import AttributeStorage from '@/storage/attribute';

import { getFolderIds, getFolderTree } from '@/services/browserBookmarks';
import { formatDay } from '@/services/date';
import { joinTitleAndTags } from '@/services/tags';
import SearchTerm from '@/ext/browser/components/SearchTerm.vue';
import ViewMode from '@/ext/browser/components/ViewMode.vue';
import BookmarkLayout from '@/ext/browser/components/BookmarkLayout.vue';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import BookmarksSync from '@/ext/browser/components/BookmarksSync.vue';
import BookmarkCard from '@/ext/browser/components/card/BookmarkCard.vue';
import AppConfirmation from '@/components/app/AppConfirmation.vue';
import BookmarkForm from '@/ext/browser/components/BookmarkForm.vue';
import SortDirection from '@/ext/browser/components/SortDirection.vue';
import DatePicker from '@/ext/browser/components/DatePicker.vue';
import PhBookmarkSimple from '~icons/ph/bookmark-simple';
import PhMagnifyingGlass from '~icons/ph/magnifying-glass';

const bookmarkStorage = new BookmarkStorage();
const attributeStorage = new AttributeStorage();

const route = useRoute();
const router = useRouter();

const drawerRef = useTemplateRef('drawer');
const scrollRef = useTemplateRef('scroll');
const deleteConfirmationRef = useTemplateRef('deleteConfirmation');
const searchRef = useTemplateRef('search');

const viewMode = useStorage('viewMode', 'masonry');
const loading = ref(true);

// Reactive state for bookmarks
const bookmarksList = ref([]);
const bookmarksTotal = ref(0);
const bookmarksQuery = ref(route.params.id ? [{ key: 'id', value: route.params.id }] : []);
const bookmarksSort = ref('desc');
const selectedDate = ref(null);

// Reactive state for attributes
const attributesSort = ref('count:desc');
const attributesTerm = ref('');
const attributesIncludes = reactive({ domain: true, tag: true, keyword: true });
const attributesList = ref([]);
const folderTree = ref([]);

const bookmarksEditState = reactive({
  original: null,
  bookmark: null,
  folders: [],
  tags: [],
});

const searchQuery = computed(() => bookmarksQuery.value.flatMap((item) => (
  item.key === 'folder' ? getFolderIds(folderTree.value, item.value).map((value) => ({ key: 'folder', value })) : item
)));

const bookmarksIsEmpty = computed(() => bookmarksList.value.length === 0 && !loading.value);
const bookmarksTotalPlaceholder = computed(() => {
  if (bookmarksQuery.value.length) return '';
  return bookmarksTotal.value ? `Search ${bookmarksTotal.value} bookmarks, or type tag:vue` : 'Search bookmarks';
});

const fillWindow = () => {
  if (bookmarksList.value.length >= PAGINATION_LIMIT) scrollRef.value?.fill();
};
useEventListener('resize', useDebounceFn(fillWindow, 200));

const switchView = async (mode) => {
  const scroller = scrollRef.value.scrollRef;
  const topBar = scroller.firstElementChild.offsetHeight;
  const card = scroller.scrollTop > 0
    && [...scroller.querySelectorAll('[data-id]')].find((item) => item.getBoundingClientRect().top >= topBar);
  viewMode.value = mode;
  await nextTick();
  if (card) scroller.querySelector(`[data-id="${card.dataset.id}"]`).scrollIntoView();
  else scrollRef.value.scrollUp();
  fillWindow();
};

const search = (skip, limit) => bookmarkStorage.search(searchQuery.value, skip, limit, bookmarksSort.value);

let searchId = 0;
let isOutdated = false;
const load = async () => {
  searchId += 1;
  const id = searchId;
  try {
    const bookmarks = await search(0, PAGINATION_LIMIT);
    if (id !== searchId) return;
    isOutdated = false;
    bookmarksList.value = bookmarks;
    loading.value = false;
    scrollRef.value?.scrollUp();
    fillWindow();
  } catch (e) {
    console.error(e);
    notify({ group: 'error', text: 'Error loading bookmarks.' }, NOTIFICATION_DURATION);
  }
};

let loadingMore = false;
const loadMore = async () => {
  if (loadingMore) return;
  loadingMore = true;
  const list = bookmarksList.value;
  try {
    const more = await search(list.length, PAGINATION_LIMIT);
    if (more.length && list === bookmarksList.value) {
      list.push(...more);
      fillWindow();
    }
  } catch (e) {
    console.error(e);
    notify({ group: 'error', text: 'Error loading bookmarks.' }, NOTIFICATION_DURATION);
  } finally {
    loadingMore = false;
  }
};

const loadMeta = async () => {
  const [attrs, folders, total] = await Promise.all([
    attributeStorage.search(attributesIncludes, ...attributesSort.value.split(':'), attributesTerm.value, 0, PAGINATION_LIMIT),
    getFolderTree(),
    bookmarkStorage.total(),
  ]);
  attributesList.value = attrs;
  folderTree.value = folders;
  bookmarksTotal.value = total;
};

const refresh = async ({ withList = true } = {}) => {
  const id = searchId;
  try {
    const [bookmarks] = await Promise.all([
      withList ? search(0, Math.max(PAGINATION_LIMIT, bookmarksList.value.length)) : null,
      loadMeta(),
    ]);
    if (bookmarks && id === searchId) {
      bookmarksList.value = bookmarks;
      fillWindow();
    }
  } catch (error) {
    console.error('Error refreshing bookmarks:', error);
    notify({ group: 'error', text: 'Failed to refresh bookmarks.' }, NOTIFICATION_DURATION);
  }
};

const loadAttributes = useDebounceFn(async ({ skip = 0, limit = PAGINATION_LIMIT, append = false, includes = attributesIncludes, sort = attributesSort.value, term = attributesTerm.value } = {}) => {
  try {
    const [sortColumn, sortDirection] = sort.split(':');
    const newAttributes = await attributeStorage.search(
      includes,
      sortColumn,
      sortDirection,
      term,
      skip,
      limit,
    );
    if (append) {
      attributesList.value.push(...newAttributes);
    } else {
      attributesList.value = newAttributes;
    }
  } catch (e) {
    console.error('Error loading attributes:', e);
    notify({ group: 'error', text: 'Error loading attributes.' }, NOTIFICATION_DURATION);
  }
}, 100);

const handleRemove = async (bookmark) => {
  if (!await deleteConfirmationRef.value.request()) return;
  try {
    const id = bookmark.id.toString();
    await browser.bookmarks.remove(id);
    bookmarksList.value = bookmarksList.value.filter((item) => item.id.toString() !== id);
    notify({ group: 'default', text: 'Bookmark successfully removed!' }, NOTIFICATION_DURATION);
    console.log(`Bookmark ${id} successfully removed`);
  } catch (error) {
    console.error('Error removing bookmark:', error);
    notify({ group: 'error', text: 'Failed to remove bookmark. Please try again.' }, NOTIFICATION_DURATION);
  }
};

const handleEdit = async (bookmark) => {
  try {
    bookmarksEditState.original = bookmark;
    bookmarksEditState.bookmark = JSON.parse(JSON.stringify(bookmark));
    drawerRef.value.open();
    const [tags, folders] = await Promise.all([bookmarkStorage.getTags(), getFolderTree()]);
    bookmarksEditState.tags = tags;
    bookmarksEditState.folders = folders;
  } catch (error) {
    console.error('Failed to load data:', error);
    notify({ group: 'error', text: 'Error loading data.' }, NOTIFICATION_DURATION);
  }
};

const handlePin = (bookmark) => {
  try {
    const status = bookmark.pinned ? 0 : 1;
    bookmark.pinned = status;
    bookmarkStorage.updatePinStatusById(bookmark.id, status);
    const message = status ? 'Added to notes!' : 'Removed from notes!';
    notify({ group: 'default', text: message }, NOTIFICATION_DURATION);
  } catch (e) {
    console.error(e);
    notify({ group: 'error', text: 'Failed to update pin status.' }, NOTIFICATION_DURATION);
  }
};

const handleSubmit = async (data) => {
  try {
    const id = String(data.id);
    const { original } = bookmarksEditState;
    // move() puts the bookmark at the end, even in the same folder
    if (data.browserTitle !== joinTitleAndTags(original.title, original.tags)) {
      await browser.bookmarks.update(id, { title: data.browserTitle });
    }
    if (String(data.folderId) !== String(original.folderId)) {
      await browser.bookmarks.move(id, { parentId: String(data.folderId) });
    }
    const bookmark = bookmarksList.value.find((item) => item.id === id);
    if (bookmark) {
      bookmark.title = data.title;
      bookmark.tags = data.tags;
      bookmark.folderId = data.folderId;
      bookmark.folderName = data.folderName;
    }
    notify({ group: 'default', text: 'Bookmark successfully saved!' }, NOTIFICATION_DURATION);
  } catch (error) {
    console.error('Failed to save bookmark:', error);
    notify({ group: 'error', text: 'Bookmark not saved.' }, NOTIFICATION_DURATION);
  } finally {
    drawerRef.value.close();
  }
};

const refreshView = useDebounceFn(() => {
  if (!scrollRef.value) return;
  isOutdated = scrollRef.value.scrollRef.scrollTop > 0;
  refresh({ withList: !isOutdated });
}, 300, { maxWait: 2000 });

const onScroll = (event) => {
  if (!isOutdated || event.target.scrollTop > 0) return;
  isOutdated = false;
  refresh();
};

const handleRuntimeMessage = (message) => {
  if (message.action === 'refresh') refreshView();
};

watch(
  [bookmarksQuery, bookmarksSort],
  async ([query]) => {
    if (!query.some((f) => f.key === 'dateAdded')) {
      selectedDate.value = null;
    }
    await load();
    if (bookmarksQuery.value.length === 0 && route.params.id) {
      router.replace({ path: '/bookmarks' });
    }
  },
  { immediate: false },
);

watch(selectedDate, (date) => {
  if (date) {
    const formatted = date.map(formatDay);
    bookmarksQuery.value = [
      ...bookmarksQuery.value.filter((f) => f.key !== 'dateAdded'),
      { key: 'dateAdded', value: formatted.join('~') },
    ];
  }
});

watch(
  [attributesSort, attributesTerm, attributesIncludes],
  () => {
    loadAttributes({ skip: 0, append: false });
  },
  { immediate: false },
);

onMounted(async () => {
  browser.runtime.onMessage.addListener(handleRuntimeMessage);
  try {
    await loadMeta();
    await load();
    searchRef.value.focus();
  } catch (error) {
    console.error('Error during component mount:', error);
    notify({ group: 'error', text: 'Error initializing bookmarks view.' }, NOTIFICATION_DURATION);
  } finally {
    loading.value = false;
  }
});

onUnmounted(() => {
  browser.runtime.onMessage.removeListener(handleRuntimeMessage);
});
</script>
