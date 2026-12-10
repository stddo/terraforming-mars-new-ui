<template>
  <div class="game-layout" :class="{'game-layout--no-dock': !hasDock, 'game-layout--no-hand': !hasHand}">
    <header class="game-layout-status"><slot name="status"></slot></header>
    <section class="game-layout-players"><slot name="players"></slot></section>
    <main class="game-layout-board"><slot name="board"></slot></main>
    <section class="game-layout-context"><slot name="context"></slot></section>
    <aside v-if="hasDock" class="game-layout-dock"><slot name="dock"></slot></aside>
    <footer v-if="hasHand" class="game-layout-hand"><slot name="hand"></slot></footer>
    <slot></slot>
  </div>
</template>

<script setup lang="ts">
withDefaults(defineProps<{
  /** True when the layout has a prompt dock column (players, not spectators). */
  hasDock?: boolean;
  /** True when the layout has a hand row at the bottom. */
  hasHand?: boolean;
}>(), {
  hasDock: true,
  hasHand: true,
});
</script>
