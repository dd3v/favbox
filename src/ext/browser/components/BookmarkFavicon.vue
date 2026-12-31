<template>
  <div>
    <img
      v-if="faviconUrl"
      v-show="loaded"
      ref="image"
      :key="faviconUrl"
      class="size-full"
      :src="faviconUrl"
      alt=""
      @load="loaded = true"
      @error="handleError"
    >

    <PhGlobe
      v-if="!loaded"
      class="size-full text-gray-500"
    />
  </div>
</template>

<script setup>
import { computed, onMounted, ref, useTemplateRef } from 'vue';
import PhGlobe from '~icons/ph/globe-simple-bold';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
});

const loaded = ref(false);
const originalFailed = ref(false);
const fallbackFailed = ref(false);

const faviconUrl = computed(() => {
  if (props.bookmark.favicon && !originalFailed.value) {
    return props.bookmark.favicon;
  }

  if (!fallbackFailed.value && props.bookmark.domain) {
    return `https://icons.duckduckgo.com/ip3/${encodeURIComponent(props.bookmark.domain)}.ico`;
  }

  return null;
});

const imageRef = useTemplateRef('image');
onMounted(() => { loaded.value = Boolean(imageRef.value?.naturalWidth); });

const handleError = () => {
  loaded.value = false;

  if (!originalFailed.value) {
    originalFailed.value = true;
  } else {
    fallbackFailed.value = true;
  }
};
</script>
