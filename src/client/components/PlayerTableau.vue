<template>
  <div class="player-tableau">
    <div v-for="card in mainCards" :key="card.name" class="cardbox">
      <ActionTarget :actions="actionsFor(card)">
        <Card :card="card" :actionUsed="isCardActivated(card, player)" :cubeColor="player.color" />
      </ActionTarget>
    </div>
    <StackedCards :cards="automatedCards" :player="player" />
    <StackedCards :cards="eventCards" :player="player" />
    <template v-if="player.selfReplicatingRobotsCards.length > 0">
      <div class="player-tableau-subtitle" v-i18n>Self-replicating Robots cards</div>
      <div v-for="card in player.selfReplicatingRobotsCards" :key="card.name" class="cardbox">
        <Card :card="card" />
      </div>
    </template>
    <template v-if="player.underworldData.tokens.length > 0">
      <div class="player-tableau-subtitle" v-i18n>Claimed Underground Resource Tokens</div>
      <UndergroundTokens :underworldData="player.underworldData" />
    </template>
  </div>
</template>

<script setup lang="ts">
import {computed, inject} from 'vue';
import {PublicPlayerModel} from '@/common/models/PlayerModel';
import {CardModel} from '@/common/models/CardModel';
import {CardType} from '@/common/cards/CardType';
import {getCardsByType, isCardActivated} from '@/client/utils/CardUtils';
import {sortActiveCards} from '@/client/utils/ActiveCardsSortingOrder';
import {getCardOrThrow} from '@/client/cards/ClientCardManifest';
import {TargetAction, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import Card from '@/client/components/card/Card.vue';
import StackedCards from '@/client/components/StackedCards.vue';
import UndergroundTokens from '@/client/components/underworld/UndergroundTokens.vue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';

const props = defineProps<{
  player: PublicPlayerModel;
  /** True when the viewer owns this tableau and may use its card actions. */
  actionable: boolean;
}>();

const controller = inject(TURN_CONTROLLER_KEY, undefined);

function hasAction(card: CardModel): boolean {
  const clientCard = getCardOrThrow(card.name);
  return clientCard.type === CardType.ACTIVE || clientCard.hasAction;
}

/** Corporations and CEOs, then cards with actions. */
const mainCards = computed((): ReadonlyArray<CardModel> => {
  const tableau = props.player.tableau;
  return [
    ...getCardsByType(tableau, [CardType.CORPORATION]),
    ...getCardsByType(tableau, [CardType.CEO]),
    ...sortActiveCards(getCardsByType(tableau, [CardType.ACTIVE, CardType.PRELUDE]).filter(hasAction)),
  ];
});
const automatedCards = computed(() => getCardsByType(props.player.tableau, [CardType.AUTOMATED, CardType.PRELUDE])
  .filter((card) => !getCardOrThrow(card.name).hasAction));
const eventCards = computed(() => getCardsByType(props.player.tableau, [CardType.EVENT]));

function actionsFor(card: CardModel): ReadonlyArray<TargetAction> {
  if (!props.actionable || controller === undefined) {
    return [];
  }
  return controller.playedCardActions(card.name);
}
</script>
