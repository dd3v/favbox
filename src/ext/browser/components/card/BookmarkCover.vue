<template>
  <div
    class="relative flex items-center justify-center overflow-hidden rounded-2xl bg-gray-100 after:pointer-events-none after:absolute after:inset-0 after:rounded-2xl after:ring-1 after:ring-inset after:ring-black/5 dark:bg-neutral-900 dark:after:ring-white/10"
    :class="fixed ? 'aspect-video' : ['min-h-24', { 'aspect-1200/630': loading }]"
  >
    <img
      ref="image"
      :src="String(bookmark.image)"
      alt=""
      class="w-full transition-opacity duration-300 ease-out"
      :class="{ 'h-full object-cover': fixed, 'opacity-0': loading }"
      @load="onLoad"
      @error="$emit('error')"
    >
    <div
      v-if="loading"
      class="absolute inset-0 flex items-center justify-center transition-opacity delay-500 starting:opacity-0"
    >
      <AppSpinner />
    </div>
  </div>
</template>

<script setup>
import { onMounted, ref, useTemplateRef } from 'vue';
import AppSpinner from '@/components/app/AppSpinner.vue';

defineProps({
  bookmark: {
    type: Object,
    required: true,
  },
  fixed: {
    type: Boolean,
    default: false,
  },
});
const emit = defineEmits(['load', 'error']);

const loading = ref(true);

const imageRef = useTemplateRef('image');
onMounted(() => { loading.value = !imageRef.value.complete; });

const onLoad = (event) => {
  loading.value = false;
  emit('load', event);
};
</script>
