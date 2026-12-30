<template>
  <div class="flex h-full flex-col">
    <div class="flex w-full pr-2">
      <div class="relative w-full">
        <PhMagnifyingGlass
          class="pointer-events-none absolute left-3 top-3 size-4 text-gray-500 dark:text-neutral-400"
          aria-hidden="true"
        />
        <input
          v-model="term"
          autocomplete="off"
          type="text"
          placeholder="Find a tag or site"
          aria-label="Search attributes"
          class="mb-1 h-10 w-full rounded-xl border-0 bg-gray-100 pl-9 pr-10 text-ui text-black ring-1 ring-transparent ring-inset transition-shadow placeholder:text-gray-500 focus:outline-none focus:ring-1 focus:ring-gray-300 focus:ring-inset dark:bg-neutral-900 dark:text-white dark:placeholder:text-neutral-400 dark:focus:ring-neutral-700"
        >
        <Popover class="relative">
          <AppTooltip
            label="Sort and filter"
            :keys="['mod', '/']"
            class="absolute -top-10 right-1.5"
          >
            <PopoverButton
              ref="popoverButtonRef"
              aria-label="Sort and filter"
              aria-keyshortcuts="Meta+/ Control+/"
              class="flex size-7 items-center justify-center rounded-lg text-gray-500 transition-colors hover:bg-black/5 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
            >
              <PhFadersHorizontal
                class="size-4"
                aria-hidden="true"
              />
            </PopoverButton>
          </AppTooltip>
          <Transition
            enter-active-class="transition duration-200 ease-out"
            enter-from-class="translate-y-1 opacity-0"
            enter-to-class="translate-y-0 opacity-100"
            leave-active-class="transition duration-150 ease-in"
            leave-from-class="translate-y-0 opacity-100"
            leave-to-class="translate-y-1 opacity-0"
          >
            <PopoverPanel class="absolute inset-x-0 top-1 z-50 rounded-2xl bg-white p-1.5 shadow-xl ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10">
              <div
                role="radiogroup"
                aria-label="Sort by"
              >
                <h3 class="px-2 pb-1 pt-1.5 text-xs text-gray-500 dark:text-neutral-400">
                  Sort by
                </h3>
                <AppRadio
                  v-for="option in SORT_OPTIONS"
                  :key="option.value"
                  v-model="sort"
                  :label="option.label"
                  :value="option.value"
                  name="sort"
                />
              </div>
              <h3 class="px-2 pb-1 pt-4 text-xs text-gray-500 dark:text-neutral-400">
                Show
              </h3>
              <SwitchGroup
                v-for="(value, key) in includes"
                :key="key"
              >
                <div class="flex h-8 w-full cursor-pointer items-center gap-x-2 rounded-lg px-2 text-ui text-gray-700 transition-colors hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-800">
                  <component
                    :is="CRITERIA[key].icon"
                    class="size-4 shrink-0"
                    :class="CRITERIA[key].color"
                    aria-hidden="true"
                  />
                  <SwitchLabel class="flex h-full flex-1 cursor-pointer items-center">
                    {{ INCLUDE_LABELS[key] }}
                  </SwitchLabel>
                  <Switch
                    v-model="includes[key]"
                    :class="value ? 'bg-black dark:bg-white' : 'bg-gray-200 dark:bg-neutral-700'"
                    class="relative inline-flex h-4.5 w-8 shrink-0 items-center rounded-full transition-colors duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900"
                  >
                    <span
                      :class="value ? 'translate-x-4 dark:bg-black' : 'translate-x-0.5'"
                      class="inline-block size-3.5 rounded-full bg-white transition-transform duration-200"
                    />
                  </Switch>
                </div>
              </SwitchGroup>
            </PopoverPanel>
          </Transition>
        </Popover>
      </div>
    </div>
    <AppInfiniteScroll
      ref="scrollRef"
      class="list-view flex h-full scroll-p-0.5 flex-col overflow-y-auto overflow-x-hidden overscroll-none py-1 pr-0.5 scrollbar-gutter-stable"
      @scroll:end="paginate"
    >
      <ul
        role="listbox"
        aria-label="Filter options"
        class="w-full"
      >
        <li
          v-for="(item, key) in items"
          :key="item.id + key"
          role="option"
          :aria-selected="selected(item.key, item.value)"
        >
          <label
            :for="item.id + key"
            :class="selected(item.key, item.value) ? 'bg-gray-200/60 text-black dark:bg-neutral-800 dark:text-white' : 'text-gray-700 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-900'"
            class="my-px flex cursor-pointer items-center gap-x-1.5 rounded-xl p-1 pr-3 text-ui transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900 dark:focus-visible:ring-white"
            tabindex="0"
            role="button"
            @keydown.enter="update(item)"
            @keydown.space.prevent="update(item)"
          >
            <span
              v-tooltip.top="{ content: CRITERIA[item.key].tooltip }"
              class="flex size-7 shrink-0 items-center justify-center"
              :class="CRITERIA[item.key].color"
            >
              <component
                :is="CRITERIA[item.key].icon"
                class="size-4"
              />
            </span>
            <input
              :id="item.id + key"
              type="checkbox"
              class="hidden"
              name="item"
              :value="item.value"
              :checked="selected(item.key, item.value)"
              @input="update(item)"
            >
            <span class="truncate">{{ item.label || item.value }}</span>
            <span class="ml-auto text-xs tabular-nums text-gray-500 dark:text-neutral-400">{{ item.count }}</span>
          </label>
        </li>
      </ul>
      <p
        v-if="term && !items.length"
        class="px-3 py-2 text-ui text-gray-500 dark:text-neutral-400"
      >
        Nothing found
      </p>
    </AppInfiniteScroll>
  </div>
</template>
<script setup>
import {
  Popover, PopoverButton, PopoverPanel, SwitchGroup, SwitchLabel,
  Switch,
} from '@headlessui/vue';
import {
  defineModel, onMounted, ref, onBeforeUnmount, watch,
} from 'vue';
import AppRadio from '@/components/app/AppRadio.vue';
import AppInfiniteScroll from '@/components/app/AppInfiniteScroll.vue';
import AppTooltip from '@/components/app/AppTooltip.vue';
import { CRITERIA } from '@/constants/criteria';
import PhFadersHorizontal from '~icons/ph/faders-horizontal';
import PhMagnifyingGlass from '~icons/ph/magnifying-glass';

const emit = defineEmits(['update:modelValue', 'paginate']);

const sort = defineModel('sort', { type: String, required: true });
const includes = defineModel('includes', { type: Object, required: true });
const term = defineModel('term', { type: String, required: true });

const props = defineProps({
  modelValue: {
    type: Array,
    required: true,
  },
  items: {
    type: Array,
    required: true,
  },
});

const SORT_OPTIONS = [
  { value: 'count:desc', label: 'Most used first' },
  { value: 'count:asc', label: 'Least used first' },
  { value: 'value:asc', label: 'Name, A to Z' },
  { value: 'value:desc', label: 'Name, Z to A' },
];
const INCLUDE_LABELS = { domain: 'Sites', tag: 'Tags', keyword: 'Keywords' };

const popoverButtonRef = ref(null);
const scrollRef = ref(null);

const selected = (key, value) => props.modelValue.some((item) => item.key === key && item.value === value);

const paginate = () => {
  emit('paginate', props.items.length);
};

const update = (item) => {
  const updatedModelValue = [...props.modelValue];
  const index = updatedModelValue.findIndex((f) => f.key === item.key && f.value === item.value);
  if (index !== -1) {
    updatedModelValue.splice(index, 1);
  } else {
    updatedModelValue.push({ key: item.key, value: item.value, label: item.label || item.value });
  }
  emit('update:modelValue', updatedModelValue);
};

const toggleMenu = () => {
  popoverButtonRef.value.el.click();
};

// In Russian and Ukrainian layouts the "/" key types a dot
const isSlash = ({ key, code }) => key === '/' || (code === 'Slash' && key === '.');

const popoverKbd = (event) => {
  if ((event.metaKey || event.ctrlKey) && isSlash(event)) {
    event.preventDefault();
    toggleMenu();
  }
};

onMounted(() => {
  document.addEventListener('keydown', popoverKbd);
});

onBeforeUnmount(() => {
  document.removeEventListener('keydown', popoverKbd);
});

watch([sort, includes, term], () => {
  scrollRef.value.scrollUp();
});
</script>
