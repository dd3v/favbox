<template>
  <li
    class="select-none"
    role="treeitem"
    :aria-expanded="hasChildren ? isExpanded : undefined"
    :aria-selected="isSelected"
  >
    <div
      role="button"
      tabindex="0"
      class="flex cursor-pointer items-center gap-1.5 rounded-xl px-2 py-2 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-gray-900 dark:focus-visible:ring-white"
      :class="isSelected ? 'bg-gray-200/60 text-black dark:bg-neutral-800 dark:text-white' : 'text-gray-700 hover:bg-gray-100 dark:text-neutral-300 dark:hover:bg-neutral-900'"
      :aria-label="`${folder.label}${folder.count ? `, ${folder.count} bookmarks` : ''}`"
      @click="select"
      @keydown.enter="select"
      @keydown.space.prevent="select"
    >
      <button
        v-if="hasChildren"
        class="flex size-4 items-center justify-center rounded opacity-70 hover:opacity-100 focus:outline-none focus-visible:ring-2 focus-visible:ring-gray-900 dark:focus-visible:ring-white"
        :aria-label="isExpanded ? 'Collapse folder' : 'Expand folder'"
        @click.stop="toggle"
        @keydown.enter.stop="toggle"
        @keydown.space.stop.prevent="toggle"
      >
        <PhCaretRight
          class="size-3 transition-transform duration-150"
          :class="{ 'rotate-90': isExpanded }"
        />
      </button>
      <span
        v-else
        class="size-4"
        aria-hidden="true"
      />
      <PhFolder
        class="size-4 shrink-0 text-gray-500 dark:text-neutral-400"
      />
      <span class="truncate text-ui">{{ folder.label }}</span>
      <span
        v-if="folder.count"
        class="ml-auto pl-2 text-xs tabular-nums text-gray-500 dark:text-neutral-400"
        aria-label="bookmark count"
      >{{ folder.count }}</span>
    </div>
    <ul
      v-if="hasChildren && isExpanded"
      class="ml-4 border-l border-gray-200 pl-1 dark:border-neutral-800"
      role="group"
    >
      <FolderTreeItem
        v-for="child in folder.children"
        :key="`${child.id}-${child.label}`"
        :folder="child"
        :selected-id="selectedId"
        :level="level + 1"
        @select="$emit('select', $event)"
      />
    </ul>
  </li>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import PhCaretRight from '~icons/ph/caret-right';
import PhFolder from '~icons/ph/folder-simple-fill';

const props = defineProps({
  folder: {
    type: Object,
    required: true,
    validator: (value) => value && typeof value === 'object' && value.id && value.label,
  },
  selectedId: {
    type: String,
    default: null,
  },
  level: {
    type: Number,
    default: 0,
    validator: (value) => typeof value === 'number' && value >= 0,
  },
});

const emit = defineEmits(['select']);

const hasChildren = computed(() => Boolean(props.folder.children?.length));

const hasSelectedChild = computed(() => {
  if (!hasChildren.value || !props.selectedId) return false;

  const checkChildren = (children) => {
    for (const child of children) {
      if (child.id === props.selectedId) return true;
      if (child.children && checkChildren(child.children)) return true;
    }
    return false;
  };

  return checkChildren(props.folder.children);
});

const isExpanded = ref(props.level < 2 || hasSelectedChild.value);

const isSelected = computed(() => props.selectedId === props.folder.id);

watch(
  () => hasSelectedChild.value,
  (hasSelected) => {
    if (hasSelected) {
      isExpanded.value = true;
    }
  },
  { immediate: true },
);

const toggle = () => {
  isExpanded.value = !isExpanded.value;
};

const select = () => {
  emit('select', { id: props.folder.id, label: props.folder.label });
};
</script>
