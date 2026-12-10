<template>
  <div id="spectator-home" :class="(game.turmoil ? 'with-turmoil': '')">
    <GameLayout :hasDock="false" :hasHand="false">
      <template #status>
        <StatusBar :viewModel="spectator" :actingPlayer="false" />
      </template>

      <template #players>
        <PlayersStrip :viewModel="spectator" @selectPlayer="onSelectPlayer" />
      </template>

      <template #board>
        <FitToBox>
          <Board
            :spaces="game.spaces"
            :expansions="game.gameOptions.expansions"
            :venusScaleLevel="game.venusScaleLevel"
            :boardName="game.gameOptions.boardName"
            :oceans_count="game.oceans"
            :oxygen_level="game.oxygenLevel"
            :temperature="game.temperature"
            :altVenusBoard="game.gameOptions.altVenusBoard"
            :aresData="game.aresData"
            :tileView="tileView"
            @toggleTileView="cycleTileView()" />
        </FitToBox>
      </template>

      <template #context>
        <div v-if="game.phase === 'end'" class="prompt-dock-game-over">
          <span v-i18n>This game is over!</span>
          <a :href="'the-end?id=' + spectator.id" v-i18n>Go to game results</a>
        </div>
        <ContextTabs :game="game" :selectedTab="selectedTab" :isPlayer="false" :badges="[]" @select="selectTab">
          <template #colonies>
            <FitToBox><ColoniesPanel :colonies="game.colonies" :players="spectator.players" /></FitToBox>
          </template>
          <template #turmoil>
            <FitToBox v-if="game.turmoil !== undefined"><Turmoil :turmoil="game.turmoil" /></FitToBox>
          </template>
          <template #moon>
            <FitToBox v-if="game.moon !== undefined"><MoonBoard :model="game.moon" :tileView="tileView" /></FitToBox>
          </template>
          <template #pathfinders>
            <PlanetaryTracks :tracks="game.pathfinders" :gameOptions="game.gameOptions" />
          </template>
          <template #delta>
            <DeltaProjectBoard :players="spectator.players" />
          </template>
          <template #milestones>
            <FitToBox :maxScale="1.5"><MilestonesAwardsPanel :milestones="game.milestones" :awards="game.awards" :showScores="spectator.players.length > 1" /></FitToBox>
          </template>
          <template #log>
            <LogPanel :viewModel="spectator" :step="game.step" @spaceClicked="onSpaceClicked" />
          </template>
        </ContextTabs>
        <WaitingFor v-show="false" v-if="game.phase !== 'end'" :playerView="spectator" :waitingfor="undefined" />
        <PurgeWarning :expectedPurgeTimeMs="game.expectedPurgeTimeMs" />
      </template>

      <div v-if="shownPlayer !== undefined" class="player-overlay" data-test="player-overlay" @click.self="shownPlayerColor = undefined">
        <div class="player-overlay-panel">
          <div :class="'player-translucent-bg-color-' + shownPlayer.color" class="other-player-header">
            <div class="player-name">{{ shownPlayer.name }} <span v-i18n>played cards</span></div>
            <AppButton size="big" type="close" @click="shownPlayerColor = undefined" :disableOnServerBusy="false" align="right" />
          </div>
          <div class="player-overlay-content">
            <PlayerTableau :player="shownPlayer" :actionable="false" />
          </div>
        </div>
      </div>
    </GameLayout>
    <CardPreview :preview="cardPreview" />
    <KeyboardShortcuts v-show="keyboardShortcutOpened" @close="keyboardShortcutOpened = false" />
  </div>
</template>

<script lang="ts">
import {defineComponent} from 'vue';

import {GameModel} from '@/common/models/GameModel';
import {SpectatorModel} from '@/common/models/SpectatorModel';
import {PublicPlayerModel} from '@/common/models/PlayerModel';
import {Color} from '@/common/Color';
import Board from '@/client/components/Board.vue';
import Turmoil from '@/client/components/turmoil/Turmoil.vue';
import MoonBoard from '@/client/components/moon/MoonBoard.vue';
import PlanetaryTracks from '@/client/components/pathfinders/PlanetaryTracks.vue';
import DeltaProjectBoard from '@/client/components/delta/DeltaProjectBoard.vue';
import LogPanel from '@/client/components/logpanel/LogPanel.vue';
import WaitingFor from '@/client/components/WaitingFor.vue';
import PurgeWarning from '@/client/components/common/PurgeWarning.vue';
import AppButton from '@/client/components/common/AppButton.vue';
import KeyboardShortcuts from '@/client/components/KeyboardShortcuts.vue';
import PlayerTableau from '@/client/components/PlayerTableau.vue';
import MilestonesAwardsPanel from '@/client/components/MilestonesAwardsPanel.vue';
import ColoniesPanel from '@/client/components/colonies/ColoniesPanel.vue';
import PlayersStrip from '@/client/components/overview/PlayersStrip.vue';
import GameLayout from '@/client/components/layout/GameLayout.vue';
import StatusBar from '@/client/components/layout/StatusBar.vue';
import ContextTabs from '@/client/components/layout/ContextTabs.vue';
import FitToBox from '@/client/components/layout/FitToBox.vue';
import CardPreviewComponent from '@/client/components/layout/CardPreview.vue';
import {CardPreview, CARD_PREVIEW_KEY} from '@/client/components/card/cardPreview';
import {ContextTab, tabsFor} from '@/client/components/layout/contextTabsList';
import {HomeMixin} from '@/client/mixins/HomeMixin';
import {setDocumentTitle} from '@/client/utils/documentTitle';

type DataModel = {
  /** The player whose tableau is shown in the overlay, if any. */
  shownPlayerColor: Color | undefined;
  cardPreview: CardPreview;
};

export default defineComponent({
  name: 'SpectatorHome',
  mixins: [HomeMixin],
  props: {
    spectator: {
      type: Object as () => SpectatorModel,
      required: true,
    },
  },
  data(): DataModel {
    return {
      shownPlayerColor: undefined,
      cardPreview: new CardPreview(),
    };
  },
  provide() {
    return {
      [CARD_PREVIEW_KEY as symbol]: this.cardPreview,
    };
  },
  computed: {
    game(): GameModel {
      return this.spectator.game;
    },
    shownPlayer(): PublicPlayerModel | undefined {
      return this.spectator.players.find((player) => player.color === this.shownPlayerColor);
    },
  },
  components: {
    Board,
    Turmoil,
    MoonBoard,
    PlanetaryTracks,
    DeltaProjectBoard,
    LogPanel,
    WaitingFor,
    PurgeWarning,
    AppButton,
    KeyboardShortcuts,
    PlayerTableau,
    MilestonesAwardsPanel,
    ColoniesPanel,
    PlayersStrip,
    GameLayout,
    StatusBar,
    ContextTabs,
    FitToBox,
    CardPreview: CardPreviewComponent,
  },
  methods: {
    contextTabs(): Array<ContextTab> {
      return tabsFor(this.game, false);
    },
    onSelectPlayer(color: Color): void {
      this.shownPlayerColor = this.shownPlayerColor === color ? undefined : color;
    },
  },
  mounted() {
    setDocumentTitle(this.game.name);
  },
});
</script>
