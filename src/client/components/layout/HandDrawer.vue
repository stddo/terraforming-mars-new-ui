<template>
  <div class="hand-drawer">
    <div class="hand-drawer-header">
      <span class="hand-drawer-title" v-i18n>Cards In Hand</span>
      <span class="hand-drawer-count">{{ cards.length }}</span>
      <CardSortButtons v-model:sortOrder="sortOrder" />
    </div>
    <div class="hand-drawer-cards">
      <template v-if="playerView.draftedCards.length > 0">
        <div class="hand-drawer-group">
          <div class="hand-drawer-group-title" v-i18n>Drafted cards</div>
          <div v-for="card in playerView.draftedCards" :key="card.name" class="cardbox">
            <Card :card="card" />
          </div>
        </div>
      </template>
      <SortableCards
        class="hand-drawer-hand"
        :playerId="playerView.id"
        :cards="cards"
        :actionsFor="actionsFor"
        v-model:sortOrder="sortOrder" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, inject, ref} from 'vue';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {CardModel} from '@/common/models/CardModel';
import {SortOrder} from '@/client/utils/SortOrder';
import {TargetAction, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import Card from '@/client/components/card/Card.vue';
import SortableCards from '@/client/components/SortableCards.vue';
import CardSortButtons from '@/client/components/CardSortButtons.vue';

const props = defineProps<{
  playerView: PlayerViewModel;
}>();

const controller = inject(TURN_CONTROLLER_KEY, undefined);

/** Current sort order of the hand, or undefined before the player picks one and after they reorder by hand. */
const sortOrder = ref<SortOrder | undefined>(undefined);

const cards = computed((): Array<CardModel> => [
  ...props.playerView.preludeCardsInHand,
  ...props.playerView.ceoCardsInHand,
  ...props.playerView.cardsInHand,
]);

function actionsFor(card: CardModel): ReadonlyArray<TargetAction> {
  return controller?.handCardActions(card.name) ?? [];
}
</script>
