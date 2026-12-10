<template>
  <div class="action-target" :class="{'action-target--available': actions.length > 0, 'action-target--open': open}" @click="onClick" ref="root">
    <slot></slot>
    <!-- On the page itself, so scrolling or scaled panels can't clip it. -->
    <Teleport to="body">
      <div v-if="open" class="action-popover" :style="popoverStyle" data-test="action-popover" @click.stop>
        <button v-for="(action, idx) in actions" :key="idx" class="action-popover-item" data-test="action-popover-item" @click="run(action)">
          {{ $t(action.label) }}
        </button>
      </div>
    </Teleport>
  </div>
</template>

<script setup lang="ts">
import {onBeforeUnmount, ref, watch} from 'vue';

/** Half the popover's minimum width, to keep it on screen. */
const HALF_POPOVER_WIDTH = 100;
import {TargetAction} from '@/client/components/actions/turnActions';

const props = defineProps<{
  actions: ReadonlyArray<TargetAction>;
}>();

const open = ref(false);
const root = ref<HTMLElement | undefined>(undefined);

function onDocumentClick(event: MouseEvent) {
  if (root.value !== undefined && event.target instanceof Node && !root.value.contains(event.target)) {
    open.value = false;
  }
}

watch(open, (isOpen) => {
  if (isOpen) {
    document.addEventListener('click', onDocumentClick);
  } else {
    document.removeEventListener('click', onDocumentClick);
  }
});

watch(() => props.actions, (actions) => {
  if (actions.length === 0) {
    open.value = false;
  }
});

onBeforeUnmount(() => document.removeEventListener('click', onDocumentClick));

/** Where the open popover sits: centred near the top of the target. */
const popoverStyle = ref<Record<string, string>>({});

function onClick() {
  if (props.actions.length === 0) {
    return;
  }
  if (!open.value && root.value !== undefined) {
    const rect = root.value.getBoundingClientRect();
    const center = rect.left + rect.width / 2;
    const left = Math.min(Math.max(center, HALF_POPOVER_WIDTH), window.innerWidth - HALF_POPOVER_WIDTH);
    popoverStyle.value = {top: `${Math.max(rect.top + 8, 0)}px`, left: `${left}px`};
  }
  open.value = !open.value;
}

function run(action: TargetAction) {
  open.value = false;
  action.run();
}
</script>
