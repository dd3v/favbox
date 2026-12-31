<template>
  <Tooltip placement="bottom">
    <slot />
    <template #popper>
      {{ label }}<kbd
        v-for="key in keys"
        :key="key"
        class="rounded-sm bg-white/15 px-1 font-sans first-of-type:ml-1"
      >{{ KEY_LABELS[key] ?? key }}</kbd>
    </template>
  </Tooltip>
</template>

<script setup>
import { Tooltip } from 'floating-vue';

defineProps({
  label: {
    type: String,
    required: true,
  },
  keys: {
    type: Array,
    default: () => [],
  },
});

const isMac = /mac/i.test(navigator.userAgentData?.platform || navigator.platform || '');
const KEY_LABELS = {
  mod: isMac ? '⌘' : 'Ctrl',
  alt: isMac ? '⌥' : 'Alt',
  shift: isMac ? '⇧' : 'Shift',
};
</script>
