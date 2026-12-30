<template>
  <div class="flex">
    <NotificationGroup
      v-for="group in GROUPS"
      :key="group.name"
      :group="group.name"
    >
      <div class="pointer-events-none fixed inset-0 z-50 flex items-end justify-center p-6 pb-26">
        <div class="flex w-full max-w-sm flex-col items-center">
          <Notification
            v-slot="{ notifications }"
            enter="ease-out duration-300 transition"
            enter-from="translate-y-4 opacity-0"
            enter-to="translate-y-0 opacity-100"
            leave="transition ease-in duration-300"
            leave-from="opacity-100"
            leave-to="opacity-0"
            move="transition duration-300"
          >
            <div
              v-for="notification in notifications"
              :key="notification.id"
              role="alert"
              class="mt-2 flex max-w-full items-center gap-x-2.5 rounded-2xl bg-white shadow-xl ring-1 ring-black/5 py-2.5 pl-3.5 pr-4 text-ui text-gray-800 dark:bg-neutral-900 dark:text-neutral-100 dark:ring-white/10"
            >
              <component
                :is="group.icon"
                class="size-4.5 shrink-0"
                :class="group.iconClass"
                aria-hidden="true"
              />
              {{ notification.text }}
            </div>
          </Notification>
        </div>
      </div>
    </NotificationGroup>
  </div>
</template>

<script setup>
import PhCheckCircle from '~icons/ph/check-circle';
import PhWarningCircle from '~icons/ph/warning-circle';

const GROUPS = [
  { name: 'error', icon: PhWarningCircle, iconClass: 'text-red-600 dark:text-red-400' },
  { name: 'default', icon: PhCheckCircle, iconClass: 'text-gray-500 dark:text-neutral-400' },
];
</script>
