<template>
  <TransitionRoot
    appear
    :show="isOpen"
    as="template"
  >
    <Dialog
      as="div"
      class="relative z-30"
      @close="close"
    >
      <TransitionChild
        as="template"
        enter="duration-300 ease-out"
        enter-from="opacity-0"
        enter-to="opacity-100"
        leave="duration-200 ease-in"
        leave-from="opacity-100"
        leave-to="opacity-0"
      >
        <div class="fixed inset-0 bg-transparent backdrop-blur" />
      </TransitionChild>
      <div class="fixed inset-0 overflow-y-auto">
        <div class="flex min-h-full items-center justify-center p-4 text-center">
          <TransitionChild
            as="template"
            enter="duration-300 ease-out"
            enter-from="opacity-0 scale-95"
            enter-to="opacity-100 scale-100"
            leave="duration-200 ease-in"
            leave-from="opacity-100 scale-100"
            leave-to="opacity-0 scale-95"
          >
            <DialogPanel
              class="flex h-screen max-h-128 w-full max-w-md overflow-hidden rounded-2xl bg-white shadow-xl ring-1 ring-black/5 transition-all focus:outline-none dark:bg-neutral-900 dark:text-white dark:ring-white/10"
            >
              <div
                class="flex w-full flex-col items-start justify-between h-full"
              >
                <div class="flex w-full flex-col flex-1 min-h-0">
                  <div class="flex w-full items-center px-4 py-3 text-gray-700">
                    <span class="mr-2 text-xl text-gray-800 dark:text-gray-200">
                      <PhMagnifyingGlassLight />
                    </span>
                    <input
                      ref="input"
                      v-model="searchTerm"
                      type="text"
                      aria-label="Search command palette"
                      class="flex-1 border-none bg-transparent text-sm outline-none ring-0 placeholder:text-gray-600 focus:border-0 focus:border-none focus:ring-0 dark:text-gray-100 dark:placeholder:text-gray-400"
                      placeholder="Search..."
                      autocomplete="off"
                      autocorrect="off"
                      spellcheck="false"
                      @blur="refocusInput"
                      @keydown.down.prevent="navigateDown"
                      @keydown.up.prevent="navigateUp"
                      @keydown.enter.prevent="selectActiveItem"
                    >
                  </div>

                  <AppInfiniteScroll
                    ref="scroll"
                    class="list-view w-full flex-1 overflow-y-auto p-1.5"
                    @scroll:end="paginate"
                  >
                    <div
                      v-if="isLoading"
                      class="flex min-h-full items-center justify-center p-4"
                    >
                      <AppSpinner class="size-6" />
                    </div>
                    <ul
                      v-else-if="items.length"
                      class="gap-y-2"
                      role="menu"
                    >
                      <li
                        v-for="(item, index) in items"
                        :key="index"
                        ref="item"
                        class="flex cursor-pointer items-center gap-x-2 rounded-lg p-1 pr-3 text-ui transition-colors hover:bg-gray-100 dark:hover:bg-neutral-800 focus:outline-none focus-visible:ring-1 focus-visible:ring-gray-400 dark:focus-visible:ring-gray-500"
                        :class="{
                          'bg-gray-200/60 dark:bg-neutral-800': activeIndex === index
                        }"
                        role="menuitem"
                        tabindex="0"
                        @click="handleCommandSelect(item)"
                        @keydown.enter="handleCommandSelect(item)"
                        @keydown.arrow-up.prevent="navigateUp"
                        @keydown.arrow-down.prevent="navigateDown"
                        @focus="activeIndex = index"
                      >
                        <div
                          class="flex size-8 items-center justify-center"
                          :class="CRITERIA[item.key].color"
                        >
                          <component
                            :is="item.icon"
                            class="size-4"
                          />
                        </div>
                        <span class="truncate text-gray-800 dark:text-neutral-100">{{ item.value }}</span>
                      </li>
                    </ul>
                    <div
                      v-else
                      class="flex min-h-full items-center justify-center p-4 text-ui text-gray-500 dark:text-neutral-400"
                    >
                      Nothing found
                    </div>
                  </AppInfiniteScroll>
                </div>
                <div
                  class="w-full px-4 py-3"
                >
                  <div class="flex items-center justify-between">
                    <div class="flex items-center gap-2">
                      <kbd
                        class="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-gray-100 px-2 text-xs text-gray-700 dark:bg-neutral-800 dark:text-neutral-200"
                      >↑↓</kbd>
                      <span class="text-xs text-gray-600 dark:text-gray-300">navigate</span>
                    </div>
                    <div class="flex items-center gap-4">
                      <div class="flex items-center gap-2">
                        <kbd
                          class="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-gray-100 px-2 text-xs text-gray-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >↵</kbd>
                        <span class="text-xs text-gray-600 dark:text-gray-300">select</span>
                      </div>
                      <div class="flex items-center gap-2">
                        <kbd
                          class="inline-flex h-6 min-w-6 items-center justify-center rounded-md bg-gray-100 px-2 text-xs text-gray-700 dark:bg-neutral-800 dark:text-neutral-200"
                        >esc</kbd>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref, useTemplateRef, watch, onMounted, onBeforeUnmount, nextTick } from 'vue';
import {
  Dialog,
  TransitionRoot,
  TransitionChild,
  DialogPanel,
} from '@headlessui/vue';
import { CRITERIA } from '@/constants/criteria';
import AttributeStorage from '@/storage/attribute';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import AppSpinner from '@/components/app/AppSpinner.vue';
import { useDebounceFn } from '@vueuse/core';

import PhMagnifyingGlassLight from '~icons/ph/magnifying-glass-light';

const attributeStorage = new AttributeStorage();
const emit = defineEmits(['onSelected', 'onVisibilityToggle']);

const isOpen = ref(false);
const searchTerm = ref('');
const activeIndex = ref(-1);
const items = ref([]);
const itemRef = useTemplateRef('item');
const inputRef = useTemplateRef('input');
const scrollListRef = useTemplateRef('scroll');
const isLoading = ref(false);

let loadingMore = false;
const paginate = async () => {
  if (loadingMore) return;
  loadingMore = true;
  try {
    const results = await attributeStorage.search(
      { tag: true, domain: true, keyword: true },
      'value',
      'asc',
      searchTerm.value,
      items.value.length,
      100,
    );
    const resultsWithIcons = results.map((item) => ({
      ...item,
      icon: CRITERIA[item.key].icon,
    }));
    items.value.push(...resultsWithIcons);
  } catch (e) {
    console.error(e);
  } finally {
    loadingMore = false;
  }
};

const scrollToActive = (newIndex) => {
  activeIndex.value = newIndex;
  const el = itemRef.value[newIndex];
  if (el) {
    el.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  }
};

const navigateDown = () => {
  const nextIndex = activeIndex.value + 1;
  if (nextIndex < items.value.length) {
    scrollToActive(nextIndex);
  }
};

const navigateUp = () => {
  const prevIndex = activeIndex.value - 1;
  if (prevIndex >= 0) {
    scrollToActive(prevIndex);
  }
};

const performSearch = useDebounceFn(async () => {
  isLoading.value = true;
  try {
    const results = await attributeStorage.search(
      { tag: true, domain: true, keyword: true },
      'value',
      'asc',
      searchTerm.value,
      0,
      100,
    );
    items.value = results.map((item) => ({
      ...item,
      icon: CRITERIA[item.key].icon,
    }));
    activeIndex.value = 0;
    scrollListRef.value?.scrollUp();
  } catch (e) {
    console.error('Search error:', e);
    items.value = [];
  } finally {
    isLoading.value = false;
  }
}, 100);

const close = () => {
  isOpen.value = false;
  searchTerm.value = '';
  activeIndex.value = -1;
  items.value = [];
  emit('onVisibilityToggle', false);
};

const handleCommandSelect = (selectedItem) => {
  emit('onSelected', [{ key: selectedItem.key, value: selectedItem.value }]);
  close();
};

const selectActiveItem = (event) => {
  if (event.isComposing) return;
  if (activeIndex.value >= 0 && activeIndex.value < items.value.length) {
    handleCommandSelect(items.value[activeIndex.value]);
  }
};

const toggle = () => {
  isOpen.value = !isOpen.value;
  if (isOpen.value) {
    performSearch();
  }
  emit('onVisibilityToggle', isOpen.value);
};

const hotKey = (event) => {
  if (event.altKey && !event.ctrlKey && !event.metaKey && event.code === 'KeyK') {
    event.preventDefault();
    event.stopPropagation();
    toggle();
  }
};

const refocusInput = () => setTimeout(() => { inputRef.value?.focus(); }, 10);

watch(searchTerm, () => {
  if (isOpen.value) {
    activeIndex.value = -1;
    performSearch();
  }
});

watch(isOpen, (open) => {
  if (open) {
    performSearch();
    nextTick(() => {
      inputRef.value?.focus();
    });
  }
});

defineExpose({ toggle });

onMounted(() => { document.addEventListener('keydown', hotKey); });
onBeforeUnmount(() => { document.removeEventListener('keydown', hotKey); });
</script>
