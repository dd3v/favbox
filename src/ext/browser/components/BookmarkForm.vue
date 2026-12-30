<template>
  <form
    class="flex flex-col gap-y-4"
    @submit.prevent="submit"
  >
    <BookmarkMeta :bookmark="bookmark" />
    <AppBookmarkFields
      v-model:title="bookmark.title"
      v-model:folder-id="bookmark.folderId"
      v-model:tags="bookmark.tags"
      :folders="folders"
      :suggestions="tags"
      :expand-level="Infinity"
    />
    <AppButton class="rounded-lg!">
      Save bookmark
    </AppButton>
  </form>
</template>

<script setup>
import { ref, watch } from 'vue';
import AppBookmarkFields from '@/components/app/AppBookmarkFields.vue';
import BookmarkMeta from '@/ext/browser/components/BookmarkMeta.vue';
import AppButton from '@/components/app/AppButton.vue';
import { joinTitleAndTags } from '@/services/tags';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
  folders: {
    type: Array,
    required: true,
    default: () => [],
  },
  tags: {
    type: Array,
    required: true,
    default: () => [],
  },
});

const bookmark = ref({ ...props.bookmark });
const emit = defineEmits(['onSubmit']);

const findLabelById = (data, id) => {
  for (const item of data) {
    if (item.id === id) {
      return item.label;
    }
    if (item.children) {
      const result = findLabelById(item.children, id);
      if (result) {
        return result;
      }
    }
  }
  return null;
};

const submit = () => {
  const value = JSON.parse(JSON.stringify(bookmark.value));
  emit('onSubmit', {
    browserTitle: joinTitleAndTags(value.title, value.tags),
    title: value.title,
    folderName: value.folderName,
    folderId: value.folderId,
    tags: value.tags,
    id: value.id,
  });
};

watch(() => bookmark.value.folderId, (newId) => {
  bookmark.value.folderName = findLabelById(props.folders, newId);
}, { immediate: true });

</script>
