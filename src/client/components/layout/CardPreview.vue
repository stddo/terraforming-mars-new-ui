<template>
  <Teleport to="body">
    <div v-if="preview.state.card !== undefined" class="card-preview" :style="style" data-test="card-preview">
      <Card :card="preview.state.card" />
    </div>
  </Teleport>
</template>

<script setup lang="ts">
import {computed} from 'vue';
import {CardPreview} from '@/client/components/card/cardPreview';
import Card from '@/client/components/card/Card.vue';

const props = defineProps<{
  preview: CardPreview;
}>();

/** Rough size of a full card, used to keep the preview on screen. */
const CARD_WIDTH = 220;
const CARD_HEIGHT = 320;
const GAP = 12;

/** Beside the hovered card: to its right, or to its left when there is no room. */
const style = computed(() => {
  const rect = props.preview.state.rect;
  if (rect === undefined) {
    return {};
  }
  const roomOnRight = rect.right + GAP + CARD_WIDTH <= window.innerWidth;
  const left = roomOnRight ? rect.right + GAP : Math.max(rect.left - GAP - CARD_WIDTH, 0);
  const top = Math.min(Math.max(rect.top + rect.height / 2 - CARD_HEIGHT / 2, 0), Math.max(window.innerHeight - CARD_HEIGHT, 0));
  return {left: `${left}px`, top: `${top}px`};
});
</script>
