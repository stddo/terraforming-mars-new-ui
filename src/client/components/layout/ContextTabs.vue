<template>
  <div class="context-tabs">
    <div class="context-tabs-bar" role="tablist">
      <button v-for="tab in tabs"
        :key="tab.id"
        class="context-tab"
        :class="{'context-tab--selected': tab.id === selectedTab}"
        role="tab"
        :data-test="'tab-' + tab.id"
        @click="$emit('select', tab.id)">
        <span v-i18n>{{ tab.label }}</span>
        <span v-if="badges.includes(tab.id)" class="context-tab-badge" data-test="tab-badge"></span>
      </button>
    </div>
    <div class="context-tabs-content">
      <slot :name="selectedTab"></slot>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, watch} from 'vue';
import {GameModel} from '@/common/models/GameModel';
import {ContextTabId, tabsFor} from '@/client/components/layout/contextTabsList';

const props = defineProps<{
  game: GameModel;
  selectedTab: ContextTabId;
  /** True when the viewer is a player (not a spectator); shows the player-only tabs. */
  isPlayer: boolean;
  /** Tabs with something the player can do right now. */
  badges: ReadonlyArray<ContextTabId>;
}>();

const emit = defineEmits<{
  (e: 'select', tab: ContextTabId): void;
}>();

const tabs = computed(() => tabsFor(props.game, props.isPlayer));

// Falls back to the first tab when the selected one doesn't exist in this game.
watch(tabs, (current) => {
  if (current.length > 0 && !current.some((tab) => tab.id === props.selectedTab)) {
    emit('select', current[0].id);
  }
}, {immediate: true});
</script>
