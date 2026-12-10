<template>
  <PopupPanel @close="$emit('close')">
    <template #header>
      <h2>Keyboard Shortcuts</h2>
    </template>
    S - Played Cards<br>
    F - Colonies<br>
    1-9 - Switch between the panel tabs<br>
    <br>
    ? - Show this help<br>
    ESC - close this help<br>
    <br>More coming.
  </PopupPanel>
</template>
<script lang="ts">
import {defineComponent} from 'vue';
import PopupPanel from './common/PopupPanel.vue';

export default defineComponent({
  name: 'KeyboardShortcuts',
  components: {
    PopupPanel,
  },
  emits: ['close'],
});
</script>
