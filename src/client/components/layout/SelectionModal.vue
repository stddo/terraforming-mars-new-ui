<template>
  <div v-if="minimized" class="selection-modal-pill" data-test="selection-modal-pill">
    <span>{{ $t(title) }}</span>
    <button class="btn btn-sm btn-primary" data-test="selection-modal-restore" @click="minimized = false" v-i18n>Show</button>
  </div>
  <div v-else class="selection-modal-backdrop" data-test="selection-modal">
    <div class="selection-modal">
      <div class="selection-modal-header">
        <span class="selection-modal-title">{{ $t(title) }}</span>
        <button class="btn btn-sm" data-test="selection-modal-minimize" @click="minimized = true" v-i18n>Minimize</button>
      </div>
      <div class="selection-modal-body">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {ref, watch} from 'vue';
import {Message} from '@/common/logs/Message';

const props = defineProps<{
  title: string | Message;
  /** Changes whenever there is something new to choose, which reopens the dialog. */
  resetKey: string;
}>();

/** True when the player has put the dialog aside to look at the game. */
const minimized = ref(false);

watch(() => props.resetKey, () => {
  minimized.value = false;
});
</script>
