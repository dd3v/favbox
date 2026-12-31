<template>
  <div ref="scroll">
    <slot />
  </div>
</template>
<script setup>
import {
  nextTick, onMounted, onBeforeUnmount, useTemplateRef,
} from 'vue';

const emit = defineEmits(['scroll:end']);
const scrollRef = useTemplateRef('scroll');
let lastScrollTop = 0;

const scrollUp = () => {
  scrollRef.value.scrollTop = 0;
};

const fill = async () => {
  await nextTick();
  const el = scrollRef.value;
  if (el?.clientHeight && el.scrollHeight <= el.clientHeight) emit('scroll:end');
};

const throttle = (func, limit) => {
  let inThrottle = false;
  return (...args) => {
    const context = this;
    if (!inThrottle) {
      func.apply(context, args);
      inThrottle = true;
      setTimeout(() => {
        inThrottle = false;
      }, limit);
    }
  };
};

const onScroll = () => {
  const el = scrollRef.value;
  const currentScrollTop = el.scrollTop;
  const isScrollingDown = currentScrollTop > lastScrollTop;
  lastScrollTop = currentScrollTop;
  if (!isScrollingDown) return;
  if (Math.round(el.offsetHeight + currentScrollTop) >= el.scrollHeight * 0.75) {
    emit('scroll:end');
  }
};

const throttledScroll = throttle(onScroll, 200);

onMounted(() => scrollRef.value.addEventListener('scroll', throttledScroll));
onBeforeUnmount(() => { scrollRef.value?.removeEventListener('scroll', throttledScroll); });

defineExpose({ scrollRef, scrollUp, fill });
</script>
