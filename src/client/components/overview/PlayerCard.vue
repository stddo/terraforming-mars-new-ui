<template>
  <div class="player-row" :class="rowClasses" @click="$emit('select')" data-test="player-card">
    <span class="player-row-first" :class="{'visibility-hidden': !(firstForGen && viewModel.players.length > 1)}" v-i18n>1st</span>
    <span class="player-row-name" :title="player.name">{{ symbol + player.name }}</span>
    <span class="player-row-corp" :title="corporationNames.join(', ')">
      <span v-for="name in corporationNames" :key="name" v-i18n>{{ name }}</span>
    </span>
    <span class="player-row-stat player-row-tr" :title="$t('Terraform Rating')">
      <i class="player-row-icon resource-icon resource-icon--rating"></i>{{ player.terraformRating }}
    </span>
    <span v-for="resource in resources"
      :key="resource.type"
      class="player-row-stat player-row-resource"
      :class="{'player-row-resource--convertible': convertible(resource.type)}"
      :title="$t(resource.type)"
      :data-test="'resource-' + resource.type"
      @click="onResourceClick($event, resource.type)">
      <i class="player-row-icon resource-icon" :class="'resource-icon--' + resource.type"></i>
      <span class="player-row-amount">{{ resource.count }}</span>
      <span class="player-row-production">{{ resource.production > 0 ? '+' : '' }}{{ resource.production }}</span>
    </span>
    <span class="player-row-stat" :title="$t('Cards In Hand')">🂠 {{ player.cardsInHandNbr }}</span>
    <span class="player-row-stat" :title="$t('The number of available actions on active cards')">⚡ {{ player.availableBlueCardActionCount }}</span>
    <span class="player-row-tags">
      <span v-for="tag in tags" :key="tag.name" class="player-row-tag" :title="$t(tag.name)">
        <i class="player-row-tag-icon" :class="'tag-' + tag.name"></i>{{ tag.count }}
      </span>
    </span>
    <span class="player-row-status">
      <PlayerStatus
        :timer="player.timer"
        :showTimer="viewModel.game.gameOptions.showTimers"
        :liveTimer="viewModel.game.phase !== Phase.END"
        :actionLabel="actionLabel" />
    </span>
  </div>
</template>

<script setup lang="ts">
import {computed, inject} from 'vue';
import {PublicPlayerModel, ViewModel} from '@/common/models/PlayerModel';
import {Phase} from '@/common/Phase';
import {CardType} from '@/common/cards/CardType';
import {Tag} from '@/common/cards/Tag';
import {Resource} from '@/common/Resource';
import {playerColorClass} from '@/common/utils/utils';
import {getCard} from '@/client/cards/ClientCardManifest';
import {playerSymbol} from '@/client/utils/playerSymbol';
import {ActionLabel} from '@/client/components/overview/ActionLabel';
import {TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import PlayerStatus from '@/client/components/overview/PlayerStatus.vue';

const props = defineProps<{
  player: PublicPlayerModel;
  viewModel: ViewModel;
  firstForGen: boolean;
  actionLabel: ActionLabel;
}>();

defineEmits<{
  (e: 'select'): void;
}>();

const controller = inject(TURN_CONTROLLER_KEY, undefined);

const symbol = computed(() => playerSymbol(props.player.color, ' '));
const isSelf = computed(() => props.viewModel.thisPlayer?.color === props.player.color);
const corporationNames = computed(() => props.player.tableau
  .filter((card) => getCard(card.name)?.type === CardType.CORPORATION)
  .map((card) => card.name));

const rowClasses = computed(() => [
  playerColorClass(props.player.color, 'bg_transparent'),
  {
    'player-row--self': isSelf.value,
    'player-row--active': props.actionLabel === 'active' || props.actionLabel === 'drafting' || props.actionLabel === 'researching',
    'player-row--passed': props.actionLabel === 'passed',
  },
]);

const resources = computed(() => {
  const p = props.player;
  return [
    {type: Resource.MEGACREDITS, count: p.megacredits, production: p.megacreditProduction},
    {type: Resource.STEEL, count: p.steel, production: p.steelProduction},
    {type: Resource.TITANIUM, count: p.titanium, production: p.titaniumProduction},
    {type: Resource.PLANTS, count: p.plants, production: p.plantProduction},
    {type: Resource.ENERGY, count: p.energy, production: p.energyProduction},
    {type: Resource.HEAT, count: p.heat, production: p.heatProduction},
  ];
});

/** Tags the player has, most first. */
const tags = computed(() => (Object.entries(props.player.tags) as Array<[Tag, number]>)
  .filter(([, count]) => count > 0)
  .sort(([, a], [, b]) => b - a)
  .map(([name, count]) => ({name, count})));

const CONVERSIONS = {[Resource.HEAT]: 'convertHeat', [Resource.PLANTS]: 'convertPlants'} as const;

/** True when clicking `resource` on this row converts it. */
function convertible(resource: Resource): boolean {
  if (!isSelf.value || controller === undefined) {
    return false;
  }
  return (resource === Resource.HEAT || resource === Resource.PLANTS) && controller.find(CONVERSIONS[resource]) !== undefined;
}

/** Opens the heat or plant conversion when the player clicks that resource on their own row. */
function onResourceClick(event: MouseEvent, resource: Resource) {
  if (controller !== undefined && (resource === Resource.HEAT || resource === Resource.PLANTS) && convertible(resource)) {
    event.stopPropagation();
    controller.focus(CONVERSIONS[resource]);
  }
}
</script>
