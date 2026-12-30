<template>
  <div class="relative">
    <Treeselect
      ref="select"
      v-model="folderId"
      placeholder=""
      :clearable="false"
      :backspace-removes="false"
      :options="folders"
      no-results-text="No such folder"
      v-bind="$attrs"
      @open="isOpen = true"
      @close="isOpen = false"
      @keydown.escape.capture="closeList"
    >
      <template #option-label="{ node, labelClassName }">
        <span :class="labelClassName">
          <span class="flex items-center gap-x-1.5">
            <PhFolder
              class="size-4 shrink-0"
              aria-hidden="true"
            />
            <span class="truncate">{{ node.label }}</span>
            <PhCheck
              v-if="String(node.id) === String(folderId)"
              class="ml-auto size-3.5 shrink-0"
              aria-hidden="true"
            />
          </span>
        </span>
      </template>
    </Treeselect>
    <PhFolder
      class="pointer-events-none absolute left-2.75 top-2.5 size-4 text-black dark:text-white"
      aria-hidden="true"
    />
  </div>
</template>

<script setup>
import { ref, useTemplateRef } from 'vue';
import { Treeselect } from '@zanmato/vue3-treeselect';
import PhCheck from '~icons/ph/check-bold';
import PhFolder from '~icons/ph/folder-simple';

defineOptions({ inheritAttrs: false });
defineProps({
  folders: {
    type: Array,
    required: true,
  },
});
const folderId = defineModel({ type: [String, Number], default: null });

const selectRef = useTemplateRef('select');
const isOpen = ref(false);

const closeList = (event) => {
  if (!isOpen.value) return;
  event.preventDefault();
  event.stopPropagation();
  selectRef.value.closeMenu();
};
</script>
