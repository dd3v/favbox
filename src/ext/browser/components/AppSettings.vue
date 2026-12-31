<template>
  <div class="relative">
    <button
      type="button"
      aria-label="Settings"
      class="flex size-8 items-center justify-center rounded-xl text-gray-500 transition-colors hover:bg-gray-100 hover:text-black focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:text-neutral-400 dark:hover:bg-neutral-800 dark:hover:text-white dark:focus-visible:ring-white"
      @click="isOpen = true"
    >
      <PhGearSix class="size-4.5" />
    </button>

    <TransitionRoot
      as="template"
      :show="isOpen"
    >
      <Dialog
        class="relative z-30"
        @close="isOpen = false"
      >
        <TransitionChild
          as="template"
          enter="ease-out duration-300"
          enter-from="opacity-0"
          enter-to="opacity-100"
          leave="ease-in duration-200"
          leave-from="opacity-100"
          leave-to="opacity-0"
        >
          <div class="fixed inset-0 bg-gray-900/35 transition-opacity dark:bg-black/65" />
        </TransitionChild>
        <div class="fixed inset-0 z-10 w-screen overflow-y-auto">
          <div class="flex min-h-full items-end justify-center p-4 text-center sm:items-center sm:p-0">
            <TransitionChild
              as="template"
              enter="ease-out duration-300"
              enter-from="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
              enter-to="opacity-100 translate-y-0 sm:scale-100"
              leave="ease-in duration-200"
              leave-from="opacity-100 translate-y-0 sm:scale-100"
              leave-to="opacity-0 translate-y-4 sm:translate-y-0 sm:scale-95"
            >
              <DialogPanel class="relative overflow-hidden rounded-2xl bg-white text-left shadow-xl ring-1 ring-black/5 transition-all dark:bg-black dark:ring-white/10 sm:my-8 sm:w-full sm:max-w-sm">
                <div class="px-4 pb-5 pt-5 sm:p-6">
                  <DialogTitle
                    as="h3"
                    class="text-base font-semibold leading-6 text-black dark:text-white"
                  >
                    Settings
                  </DialogTitle>

                  <div class="mt-5 flex flex-col gap-5">
                    <RadioGroup
                      v-for="setting in SETTINGS"
                      :key="setting.label"
                      :model-value="setting.model.value"
                      @update:model-value="setting.model.value = $event"
                    >
                      <RadioGroupLabel class="text-xs font-medium text-gray-500 dark:text-neutral-400">
                        {{ setting.label }}
                      </RadioGroupLabel>
                      <div class="mt-2 rounded-xl bg-gray-100 p-1 dark:bg-neutral-900">
                        <div class="relative flex">
                          <span
                            class="absolute inset-y-0 left-0 rounded-lg bg-white shadow-sm transition-transform! duration-300 ease-out motion-reduce:transition-none! dark:bg-neutral-700/70"
                            :style="getPillStyle(setting)"
                          />
                          <RadioGroupOption
                            v-for="option in setting.options"
                            v-slot="{ checked }"
                            :key="option.value"
                            :value="option.value"
                            class="relative flex-1 rounded-lg focus:outline-none focus-visible:ring-gray-900 in-data-headlessui-focus-visible:focus-visible:ring-2 dark:focus-visible:ring-white"
                          >
                            <div
                              class="flex cursor-pointer items-center justify-center gap-1.5 py-1.5 text-xs transition-colors duration-300"
                              :class="checked
                                ? 'text-black dark:text-white'
                                : 'text-gray-500 hover:text-black dark:text-neutral-400 dark:hover:text-white'"
                            >
                              <component
                                :is="option.icon"
                                v-if="option.icon"
                                class="size-3.5"
                                aria-hidden="true"
                              />
                              {{ option.label }}
                            </div>
                          </RadioGroupOption>
                        </div>
                      </div>
                    </RadioGroup>
                  </div>
                </div>
              </DialogPanel>
            </TransitionChild>
          </div>
        </div>
      </Dialog>
    </TransitionRoot>
  </div>
</template>
<script setup>
import { computed, ref } from 'vue';
import {
  Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot,
  RadioGroup, RadioGroupOption, RadioGroupLabel,
} from '@headlessui/vue';
import {
  FONT_SIZES, fontSize, mode, skipDeleteConfirmation,
} from '@/composables/useAppSettings';
import PhGearSix from '~icons/ph/gear-six';
import PhMonitor from '~icons/ph/monitor';
import PhMoon from '~icons/ph/moon';
import PhSun from '~icons/ph/sun';

const isOpen = ref(false);

const deleteConfirmationChoice = computed({
  get: () => (skipDeleteConfirmation.value ? 'skip' : 'ask'),
  set: (value) => { skipDeleteConfirmation.value = value === 'skip'; },
});

const SETTINGS = [
  {
    label: 'Theme',
    model: mode,
    options: [
      { value: 'light', label: 'Light', icon: PhSun },
      { value: 'dark', label: 'Dark', icon: PhMoon },
      { value: 'auto', label: 'System', icon: PhMonitor },
    ],
  },
  { label: 'Font size', model: fontSize, options: FONT_SIZES },
  {
    label: 'Delete bookmark confirmation',
    model: deleteConfirmationChoice,
    options: [
      { value: 'ask', label: 'Ask' },
      { value: 'skip', label: "Don't ask" },
    ],
  },
];

const getPillStyle = ({ model, options }) => {
  const index = options.findIndex(({ value }) => value === model.value);
  return { width: `${100 / options.length}%`, transform: `translateX(${index * 100}%)` };
};
</script>
