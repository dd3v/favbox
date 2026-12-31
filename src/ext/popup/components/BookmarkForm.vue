<template>
  <form
    class="flex flex-col gap-y-4"
    @submit.prevent="submit"
  >
    <AppBookmarkFields
      v-model:title="bookmarkTitle"
      v-model:folder-id="selectedFolder"
      v-model:tags="selectedTags"
      :folders="folders"
      :suggestions="tags"
      required
    />
    <AppButton class="rounded-lg!">
      Save bookmark
    </AppButton>
  </form>
</template>
<script setup>
import { ref, watch } from 'vue';

import AppBookmarkFields from '@/components/app/AppBookmarkFields.vue';
import AppButton from '@/components/app/AppButton.vue';
import { joinTitleAndTags } from '@/services/tags';

const props = defineProps({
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
  title: {
    type: String,
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
});

const bookmarkTitle = ref(props.title);

watch(() => props.title, (newTitle) => {
  bookmarkTitle.value = newTitle;
});
const selectedFolder = ref(1);
const selectedTags = ref([]);

const emit = defineEmits(['submit']);

const submit = () => {
  emit('submit', { title: joinTitleAndTags(bookmarkTitle.value, selectedTags.value), url: props.url, parentId: String(selectedFolder.value) });
};
</script>
