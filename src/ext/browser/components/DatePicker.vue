<template>
  <div
    ref="rootRef"
    class="relative"
  >
    <button
      ref="buttonRef"
      v-tooltip.bottom="{ content: 'Date filter' }"
      type="button"
      class="inline-flex size-10 items-center justify-center rounded-xl text-gray-600 transition-colors hover:bg-gray-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
      aria-label="Date filter"
      @click="toggleCalendar"
    >
      <PhCalendarBlank class="size-5" />
    </button>
    <Transition
      enter-active-class="transition duration-200 ease-out"
      enter-from-class="translate-y-1 opacity-0"
      enter-to-class="translate-y-0 opacity-100"
      leave-active-class="transition duration-150 ease-in"
      leave-from-class="translate-y-0 opacity-100"
      leave-to-class="translate-y-1 opacity-0"
    >
      <div
        v-if="isOpen"
        class="absolute right-0 z-50 mt-1.5 rounded-2xl bg-white p-2.5 shadow-xl ring-1 ring-black/5 dark:bg-neutral-900 dark:ring-white/10"
      >
        <VueDatePicker
          v-model="selectedDate"
          :enable-time-picker="false"
          :dark="isDarkMode"
          :range="true"
          :inline="true"
          :auto-apply="true"
          @update:model-value="onDateSelected"
        />
      </div>
    </Transition>
  </div>
</template>

<script setup>
import { ref, computed, onMounted, onBeforeUnmount } from 'vue';
import { onKeyStroke } from '@vueuse/core';
import { mode } from '@/composables/useAppSettings';
import VueDatePicker from '@vuepic/vue-datepicker';
import PhCalendarBlank from '~icons/ph/calendar-blank';

const props = defineProps({
  modelValue: {
    type: [Date, String, Array, null],
    default: null,
  },
});

const emit = defineEmits(['update:modelValue']);

const isOpen = ref(false);
const rootRef = ref(null);
const buttonRef = ref(null);

const selectedDate = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const isDarkMode = computed(() => mode.state.value === 'dark');

const toggleCalendar = () => {
  isOpen.value = !isOpen.value;
};

const onDateSelected = (value) => {
  selectedDate.value = value;
  isOpen.value = false;
};

const handleClickOutside = (event) => {
  if (isOpen.value && rootRef.value && !rootRef.value.contains(event.target)) {
    isOpen.value = false;
  }
};

onKeyStroke('Escape', () => {
  if (!isOpen.value) return;
  isOpen.value = false;
  buttonRef.value.focus();
});

onMounted(() => {
  document.addEventListener('mousedown', handleClickOutside);
});

onBeforeUnmount(() => {
  document.removeEventListener('mousedown', handleClickOutside);
});
</script>
