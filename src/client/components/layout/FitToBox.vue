<template>
  <div class="fit-to-box" ref="box">
    <div class="fit-to-box-content" ref="content" :style="contentStyle">
      <slot></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, onBeforeUnmount, onMounted, ref} from 'vue';

const props = withDefaults(defineProps<{
  /** The largest scale to apply. Content is never enlarged past this. */
  maxScale?: number;
}>(), {
  maxScale: 1,
});

const box = ref<HTMLElement | undefined>(undefined);
const content = ref<HTMLElement | undefined>(undefined);
const scale = ref(1);
let observer: ResizeObserver | undefined;

/** The box's inner size when last measured. */
const boxSize = ref({width: 0, height: 0});

/** Where the content's drawing starts and how far it reaches, at scale 1, relative to its own box. */
const extent = ref({left: 0, top: 0, width: 0, height: 0});

/*
 * Measures everything the content draws, including children positioned outside its box,
 * such as the board's off-planet spaces.
 */
function measure(element: HTMLElement): {left: number, top: number, width: number, height: number} | undefined {
  // The wrapper's own box is left out: a child drawn smaller than its layout box, like the scaled
  // Turmoil board, would otherwise leave empty space counted as content.
  const origin = element.getBoundingClientRect();
  let left = Infinity;
  let top = Infinity;
  let right = -Infinity;
  let bottom = -Infinity;
  for (const child of Array.from(element.querySelectorAll('*'))) {
    const rect = child.getBoundingClientRect();
    if (rect.width === 0 || rect.height === 0) {
      continue;
    }
    left = Math.min(left, rect.left);
    top = Math.min(top, rect.top);
    right = Math.max(right, rect.right);
    bottom = Math.max(bottom, rect.bottom);
  }
  const current = scale.value;
  if (!(right - left > 0) || !(bottom - top > 0) || current === 0) {
    return undefined;
  }
  return {
    left: (left - origin.left) / current,
    top: (top - origin.top) / current,
    width: (right - left) / current,
    height: (bottom - top) / current,
  };
}

/** Recomputes the scale that makes the content fit the box, centred both ways. */
function refit() {
  if (box.value === undefined || content.value === undefined) {
    return;
  }
  const measured = measure(content.value);
  if (measured === undefined) {
    return;
  }
  extent.value = measured;
  boxSize.value = {width: box.value.clientWidth, height: box.value.clientHeight};
  const fit = Math.min(boxSize.value.width / measured.width, boxSize.value.height / measured.height);
  scale.value = Math.min(props.maxScale, fit);
}

const contentStyle = computed(() => {
  const s = scale.value;
  const {width: boxWidth, height: boxHeight} = boxSize.value;
  const {left, top, width, height} = extent.value;
  const x = (boxWidth - width * s) / 2 - left * s;
  const y = (boxHeight - height * s) / 2 - top * s;
  return {transform: `translate(${x}px, ${y}px) scale(${s})`};
});

onMounted(() => {
  if (typeof ResizeObserver === 'undefined') {
    return;
  }
  observer = new ResizeObserver(() => refit());
  if (box.value !== undefined) {
    observer.observe(box.value);
  }
  if (content.value !== undefined) {
    observer.observe(content.value);
  }
  refit();
});

onBeforeUnmount(() => observer?.disconnect());
</script>
