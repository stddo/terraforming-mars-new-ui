<template>
  <div class="players-strip">
    <PlayerCard
      v-for="(player, index) in viewModel.players"
      :key="player.color"
      :player="player"
      :viewModel="viewModel"
      :firstForGen="index === 0"
      :actionLabel="getActionLabel(viewModel, player)"
      @select="$emit('selectPlayer', player.color)" />
  </div>
</template>

<script setup lang="ts">
import {ViewModel} from '@/common/models/PlayerModel';
import {Color} from '@/common/Color';
import {getActionLabel} from '@/client/components/overview/playerActionLabel';
import PlayerCard from '@/client/components/overview/PlayerCard.vue';

defineProps<{
  viewModel: ViewModel;
}>();

defineEmits<{
  (e: 'selectPlayer', color: Color): void;
}>();
</script>
