<template>
  <span
    class="inline-flex max-w-full items-center"
    :class="look.tag"
  >
    <component
      :is="criterion.icon"
      v-if="look.icon"
      class="shrink-0"
      :class="[criterion.color, look.icon]"
      aria-hidden="true"
    />
    <span class="truncate"><slot /></span>
    <button
      v-if="closable"
      type="button"
      aria-label="Remove"
      class="-mr-1 flex shrink-0 items-center justify-center rounded-md text-gray-500 transition-colors hover:bg-black/8 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-white/15 dark:hover:text-white dark:focus-visible:ring-white"
      :class="look.button"
      @click.stop="$emit('onClose')"
    >
      <PhX
        class="size-2.5"
        aria-hidden="true"
      />
    </button>
  </span>
</template>

<script setup>
import { computed } from 'vue';
import { getCriterion } from '@/constants/criteria';
import PhX from '~icons/ph/x-bold';

const LOOKS = {
  small: { tag: 'gap-x-0.5 text-xs text-gray-600 dark:text-neutral-300', icon: 'size-2.5', button: 'size-4' },
  flat: { tag: 'h-6 gap-x-1 rounded-md bg-gray-100 px-2 text-xs text-gray-800 dark:bg-neutral-800 dark:text-neutral-100', button: 'size-4' },
  raised: { tag: 'h-7 gap-x-1.5 rounded-lg bg-white px-2 text-ui text-gray-800 shadow-sm dark:bg-neutral-700/70 dark:text-neutral-100', icon: 'size-3.5', button: 'size-5' },
};

const props = defineProps({
  kind: {
    type: String,
    default: 'tag',
  },
  small: {
    type: Boolean,
    default: false,
  },
  flat: {
    type: Boolean,
    default: false,
  },
  closable: {
    type: Boolean,
    default: false,
  },
});
defineEmits(['onClose']);

const criterion = computed(() => getCriterion(props.kind));
const look = computed(() => LOOKS[(props.small && 'small') || (props.flat && 'flat') || 'raised']);
</script>
