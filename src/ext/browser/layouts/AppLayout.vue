<template>
  <div class="flex h-screen w-full scroll-smooth bg-white font-sans dark:bg-black">
    <ASide :items="menu" />
    <main class="size-full overflow-hidden">
      <Suspense>
        <RouterView v-slot="{ Component, route }">
          <KeepAlive include="HealthCheckView">
            <component
              :is="Component"
              :key="route.name"
            />
          </KeepAlive>
        </RouterView>
      </Suspense>
    </main>
    <AppNotifications />
  </div>
</template>

<script setup>
import { onErrorCaptured } from 'vue';
import { notify } from 'notiwind';
import AppNotifications from '@/components/app/AppNotifications.vue';
import ASide from '@/ext/browser/components/ASide.vue';
import PhBookmarkSimple from '~icons/ph/bookmark-simple';
import PhBookmarkSimpleFill from '~icons/ph/bookmark-simple-fill';
import PhCopy from '~icons/ph/copy';
import PhCopyFill from '~icons/ph/copy-fill';
import PhLinkBreak from '~icons/ph/link-break';
import PhLinkBreakBold from '~icons/ph/link-break-bold';
import PhNote from '~icons/ph/note';
import PhNoteFill from '~icons/ph/note-fill';

const menu = [
  { name: 'BookmarksView', label: 'Bookmarks', icon: PhBookmarkSimple, activeIcon: PhBookmarkSimpleFill, tooltip: 'View all bookmarks' },
  { name: 'NotesView', label: 'Notes', icon: PhNote, activeIcon: PhNoteFill, tooltip: 'Bookmarks with notes' },
  { name: 'HealthCheckView', label: 'Health Check', icon: PhLinkBreak, activeIcon: PhLinkBreakBold, tooltip: 'Check broken links' },
  { name: 'DuplicatesView', label: 'Duplicates', icon: PhCopy, activeIcon: PhCopyFill, tooltip: 'Find duplicate bookmarks' },
];

onErrorCaptured((e) => {
  notify({ group: 'error', text: e.message }, 8500);
});
</script>

<style>
html, body {
  overflow: hidden;
  overscroll-behavior: none;
}
</style>
