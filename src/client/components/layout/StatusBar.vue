<template>
  <div class="status-bar" :class="{'status-bar--acting': isAnimated}">
    <div class="status-bar-item status-bar-generation" :title="$t('Generation Marker')">
      <span class="status-bar-label" v-i18n>GEN</span>
      <span class="status-bar-value" data-test="generation">{{ game.generation }}</span>
    </div>
    <div class="status-bar-item status-bar-params global-params">
      <GlobalParameterValue :param="GlobalParameter.TEMPERATURE" :value="game.temperature" :boardName="gameOptions.boardName" />
      <GlobalParameterValue :param="GlobalParameter.OXYGEN" :value="game.oxygenLevel" :boardName="gameOptions.boardName" />
      <GlobalParameterValue :param="GlobalParameter.OCEANS" :value="game.oceans" :boardName="gameOptions.boardName" />
      <GlobalParameterValue v-if="gameOptions.expansions.venus" :param="GlobalParameter.VENUS" :value="game.venusScaleLevel" :boardName="gameOptions.boardName" />
      <MoonGlobalParameterValue v-if="game.moon" :moonData="game.moon" />
    </div>
    <div v-if="gameOptions.expansions.turmoil && game.turmoil !== undefined" class="status-bar-item" :title="$t('Ruling Party')">
      <div class="party-name party-name-indicator" :class="rulingPartyClass"><span v-i18n>{{ rulingParty }}</span></div>
    </div>
    <div class="status-bar-item status-bar-deck" :title="$t('Deck')">
      🂠 {{ game.deckSize }} &nbsp; 🗑 {{ game.discardPileSize }}
    </div>
    <div class="status-bar-spacer"></div>
    <div v-if="playerColor !== undefined" class="status-bar-item" :title="$t('Player Color Cube')">
      <div class="status-bar-cube" :class="`player-bg-color-${playerColor}`"></div>
    </div>
    <div class="status-bar-item status-bar-icons">
      <LanguageIcon />
      <div class="sidebar-item sidebar-item--info" :title="$t('Information panel')">
        <i class="sidebar-icon sidebar-icon--info"
          :class="{'sidebar-item--is-active': infoOpen}"
          @click="infoOpen = !infoOpen"
          :title="$t('game setup details')"></i>
        <InfoPanel v-if="infoOpen"
          :gameOptions="gameOptions"
          :playerNumber="viewModel.players.length"
          :lastSoloGeneration="game.lastSoloGeneration"
          :deckSize="game.deckSize"
          :discardPileSize="game.discardPileSize"
          :otherDeckSizes="game.otherDeckSizes"
          @close="infoOpen = false" />
      </div>
      <a href="help" target="_blank">
        <div class="sidebar-item sidebar-item--help">
          <i class="sidebar-icon sidebar-icon--help" :title="$t('player aid')"></i>
        </div>
      </a>
      <PreferencesIcon />
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, ref} from 'vue';
import {ViewModel} from '@/common/models/PlayerModel';
import {GlobalParameter} from '@/common/GlobalParameter';
import {PartyName} from '@/common/turmoil/PartyName';
import {Color} from '@/common/Color';
import {getPreferences} from '@/client/utils/PreferencesManager';
import GlobalParameterValue from '@/client/components/GlobalParameterValue.vue';
import MoonGlobalParameterValue from '@/client/components/moon/MoonGlobalParameterValue.vue';
import InfoPanel from '@/client/components/InfoPanel.vue';
import PreferencesIcon from '@/client/components/PreferencesIcon.vue';
import LanguageIcon from '@/client/components/LanguageIcon.vue';

const props = defineProps<{
  viewModel: ViewModel;
  /** True when this player must act now. */
  actingPlayer: boolean;
  /** The viewer's color, or undefined for spectators. */
  playerColor?: Color;
}>();

const infoOpen = ref(false);
const game = computed(() => props.viewModel.game);
const gameOptions = computed(() => props.viewModel.game.gameOptions);
const isAnimated = computed(() => props.actingPlayer && getPreferences().hide_animated_sidebar === false);

const rulingPartyClass = computed(() => {
  const ruling = game.value.turmoil?.ruling;
  return ruling === undefined ? undefined : `party-name--${ruling.toLowerCase().split(' ').join('_')}`;
});

const rulingParty = computed(() => {
  const ruling = game.value.turmoil?.ruling;
  switch (ruling) {
  case PartyName.MARS:
    return 'Mars';
  case PartyName.SCIENTISTS:
    return 'Science';
  case PartyName.KELVINISTS:
    return 'Kelvin';
  case undefined:
    return '???';
  default:
    return ruling;
  }
});
</script>
