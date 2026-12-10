<template>
  <div class="standard-projects-panel">
    <div v-for="(row, index) in rows" :key="index" class="standard-projects-row">
      <div v-for="card in row" :key="card.name" class="cardbox" :class="{'standard-project--disabled': actionsFor(card.name).length === 0}">
        <ActionTarget :actions="actionsFor(card.name)">
          <Card :card="card" />
        </ActionTarget>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, inject, ref, watch} from 'vue';
import {CardModel} from '@/common/models/CardModel';
import {CardName} from '@/common/cards/CardName';
import {TargetAction, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import Card from '@/client/components/card/Card.vue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import {balancedRows} from '@/client/components/layout/balancedRows';

const BASIC_STANDARD_PROJECTS: ReadonlyArray<CardName> = [
  CardName.POWER_PLANT_STANDARD_PROJECT,
  CardName.ASTEROID_STANDARD_PROJECT,
  CardName.AQUIFER_STANDARD_PROJECT,
  CardName.GREENERY_STANDARD_PROJECT,
  CardName.CITY_STANDARD_PROJECT,
];

const controller = inject(TURN_CONTROLLER_KEY, undefined);

/** The standard projects last offered by the server, kept so they stay visible between turns. */
const lastOffered = ref<ReadonlyArray<CardModel> | undefined>(undefined);

const offered = computed((): ReadonlyArray<CardModel> | undefined => {
  const option = controller?.find('standardProject');
  return option?.input.type === 'projectCard' ? option.input.cards : undefined;
});

watch(offered, (cards) => {
  if (cards !== undefined) {
    lastOffered.value = cards;
  }
}, {immediate: true});

const cards = computed((): ReadonlyArray<CardModel> => {
  const standardProjects = offered.value ?? lastOffered.value ??
    BASIC_STANDARD_PROJECTS.map((name): CardModel => ({name}));
  return [{name: CardName.SELL_PATENTS_STANDARD_PROJECT}, ...standardProjects];
});

/** The projects, at most four to a row, with rows as even as possible. */
const rows = computed(() => balancedRows(cards.value, 4));

function actionsFor(cardName: CardName): ReadonlyArray<TargetAction> {
  if (controller === undefined) {
    return [];
  }
  if (cardName === CardName.SELL_PATENTS_STANDARD_PROJECT) {
    const sellPatents = controller.find('sellPatents');
    return sellPatents === undefined ? [] : [{label: sellPatents.input.title, run: () => controller.focus('sellPatents')}];
  }
  return controller.standardProjectActions(cardName);
}
</script>
