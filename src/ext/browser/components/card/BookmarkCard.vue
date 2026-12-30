<template>
  <component
    :is="displayComponent"
    :bookmark="bookmark"
    @pointerenter.once="reached = true"
    @focusin.once="reached = true"
  >
    <template
      v-if="reached"
      #actions
    >
      <div class="absolute right-2 top-0 z-10">
        <div class="flex gap-x-1.5">
          <CardAction
            danger
            :icon="PhTrashSimple"
            label="Delete"
            class="-translate-y-12 starting:group-hover:-translate-y-12 duration-150"
            :class="shownClass"
            @click="$emit('onRemove', bookmark)"
          />
          <CardAction
            :active="bookmark.pinned !== 0"
            :icon="PhNotePencil"
            :label="bookmark.pinned ? 'Remove from Notes' : 'Add to Notes'"
            class="-translate-y-12 starting:group-hover:-translate-y-12 duration-500"
            :class="shownClass"
            @click="$emit('onPin', bookmark)"
          />
          <CardAction
            :icon="PhPencilSimple"
            label="Update bookmark"
            class="-translate-y-12 starting:group-hover:-translate-y-12 duration-1000"
            :class="shownClass"
            @click="$emit('onEdit', bookmark)"
          />
        </div>
      </div>
    </template>
  </component>
</template>
<script setup>
import { computed, ref } from 'vue';
import CardAction from '@/ext/browser/components/card/CardAction.vue';
import CardView from '@/ext/browser/components/card/type/CardView.vue';
import ListView from '@/ext/browser/components/card/type/ListView.vue';
import MasonryView from '@/ext/browser/components/card/type/MasonryView.vue';

import PhTrashSimple from '~icons/ph/trash-simple';
import PhNotePencil from '~icons/ph/note-pencil';
import PhPencilSimple from '~icons/ph/pencil-simple';

const props = defineProps({
  bookmark: {
    type: Object,
    required: true,
    default: () => {},
  },
  displayType: {
    type: String,
    required: true,
    default: 'masonry',
  },
});
defineEmits(['onRemove', 'onEdit', 'onPin']);

const reached = ref(false);

const shownClass = computed(() => (props.displayType === 'list'
  ? 'group-hover:translate-y-4 group-has-focus-visible:translate-y-4'
  : 'group-hover:translate-y-2 group-has-focus-visible:translate-y-2'));

const displayComponent = computed({
  get: () => {
    switch (props.displayType) {
      case 'card':
        return CardView;
      case 'list':
        return ListView;
      case 'masonry':
        return MasonryView;
      default:
        return MasonryView;
    }
  },
});
</script>
