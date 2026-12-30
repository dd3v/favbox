<template>
  <TransitionRoot
    as="template"
    :show="isOpen"
  >
    <Dialog
      class="relative z-30"
      :initial-focus="cancelButtonRef"
      @close="cancel"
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
            <DialogPanel class="relative overflow-hidden rounded-2xl bg-white text-left shadow-xl ring-1 ring-black/5 transition-all dark:bg-black dark:ring-white/10 sm:my-8 sm:w-full sm:max-w-lg">
              <div class="px-4 pb-4 pt-5 sm:p-6 sm:pb-4">
                <div class="sm:flex sm:items-start">
                  <div class="mx-auto flex size-12 shrink-0 items-center justify-center rounded-full bg-red-100 sm:mx-0 sm:size-10">
                    <PhQuestion
                      class="size-6 text-red-600"
                      aria-hidden="true"
                    />
                  </div>
                  <div class="mt-3 text-center sm:ml-4 sm:mt-0 sm:text-left">
                    <DialogTitle
                      as="h3"
                      class="text-base font-semibold leading-6 text-black dark:text-white"
                    >
                      <slot name="title" />
                    </DialogTitle>
                    <div class="mt-2">
                      <p class="text-xs text-black dark:text-white">
                        <slot name="description" />
                      </p>
                    </div>
                    <label
                      for="confirmation-remember"
                      class="mt-3 flex items-center gap-2 text-xs text-black dark:text-white"
                    >
                      <input
                        id="confirmation-remember"
                        v-model="remember"
                        type="checkbox"
                        class="size-3.5 rounded border-gray-300 text-black focus:ring-0 dark:border-neutral-700 dark:bg-neutral-900"
                      >
                      Don't ask me again
                    </label>
                  </div>
                </div>
              </div>
              <div
                class="flex flex-col gap-2 px-4 pb-4 sm:flex-row-reverse sm:gap-y-0 sm:px-6 sm:pb-6"
              >
                <AppButton
                  variant="red"
                  class="w-full sm:w-auto"
                  @click="confirm"
                >
                  <slot name="confirm" />
                </AppButton>
                <AppButton
                  ref="cancelButtonRef"
                  variant="gray"
                  class="w-full sm:w-auto"
                  @click="cancel"
                >
                  <slot name="cancel" />
                </AppButton>
              </div>
            </DialogPanel>
          </TransitionChild>
        </div>
      </div>
    </Dialog>
  </TransitionRoot>
</template>

<script setup>
import { ref } from 'vue';
import {
  Dialog, DialogPanel, DialogTitle, TransitionChild, TransitionRoot,
} from '@headlessui/vue';
import { skipDeleteConfirmation } from '@/composables/useAppSettings';
import PhQuestion from '~icons/ph/question';
import AppButton from './AppButton.vue';

const isOpen = ref(false);
const remember = ref(false);
const cancelButtonRef = ref(null);
let resolvePromise = null;

const request = () => {
  if (skipDeleteConfirmation.value) return Promise.resolve(true);
  remember.value = false;
  return new Promise((resolve) => {
    resolvePromise = resolve;
    isOpen.value = true;
  });
};

const close = () => {
  isOpen.value = false;
};

const confirm = () => {
  if (remember.value) skipDeleteConfirmation.value = true;
  if (resolvePromise) {
    resolvePromise(true);
  }
  close();
};

const cancel = () => {
  if (resolvePromise) {
    resolvePromise(false);
  }
  close();
};

defineExpose({ request });
</script>
