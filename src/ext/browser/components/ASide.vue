<template>
  <aside class="fixed bottom-4.5 left-1/2 z-20 flex -translate-x-1/2 items-center gap-x-1.5 rounded-3xl bg-white/85 p-1.5 shadow-xl ring-1 ring-black/5 backdrop-blur-xl dark:bg-neutral-900/85 dark:ring-white/10">
    <nav
      class="relative"
      aria-label="Pages"
    >
      <div
        v-if="activeIndex !== -1"
        class="pointer-events-none absolute left-0 top-0 size-10 rounded-2xl bg-linear-to-b from-gray-800 to-gray-900 shadow-md shadow-black/20 inset-shadow-2xs inset-shadow-white/15 transition-transform duration-300 ease-out dark:from-neutral-100 dark:to-neutral-200 dark:shadow-black/40 dark:inset-shadow-white"
        :style="{ transform: `translateX(calc(${activeIndex} * (100% + 0.25rem)))` }"
      />
      <ul class="relative flex items-center gap-x-1">
        <li
          v-for="(item, index) in items"
          :key="item.name"
        >
          <RouterLink
            v-tooltip.top="{ content: item.tooltip }"
            :to="{ name: item.name }"
            class="flex size-10 items-center justify-center rounded-2xl transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 focus-visible:ring-offset-2 dark:focus-visible:ring-white dark:focus-visible:ring-offset-neutral-900"
            :class="index === activeIndex ? 'text-white delay-100 dark:text-black' : 'text-gray-500 hover:bg-black/4 hover:text-black dark:text-neutral-400 dark:hover:bg-white/6 dark:hover:text-white'"
          >
            <component
              :is="index === activeIndex ? item.activeIcon : item.icon"
              class="size-5.5"
              aria-hidden="true"
            />
            <span class="sr-only">{{ item.label }}</span>
          </RouterLink>
        </li>
      </ul>
    </nav>
    <span
      class="h-5 w-px shrink-0 bg-gray-200 dark:bg-neutral-700"
      aria-hidden="true"
    />
    <div class="flex shrink-0 items-center gap-x-0.5 pr-1">
      <AppSettings v-tooltip.top="{ content: 'Settings' }" />
      <a
        v-tooltip.top="{ content: 'GitHub' }"
        href="https://github.com/dd3v/favbox"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="GitHub repository"
        class="flex size-8 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
      >
        <PhGithubLogo class="size-4.5" />
      </a>
    </div>
  </aside>
</template>
<script setup>
import { computed } from 'vue';
import { useRoute } from 'vue-router';

import AppSettings from '@/ext/browser/components/AppSettings.vue';
import PhGithubLogo from '~icons/ph/github-logo';

const props = defineProps({
  items: {
    type: Array,
    required: true,
  },
});

const route = useRoute();
const activeIndex = computed(() => props.items.findIndex((item) => item.name === route.name));
</script>
