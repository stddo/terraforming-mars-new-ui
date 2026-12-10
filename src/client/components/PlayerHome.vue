<template>
  <div id="player-home" :class="(game.turmoil ? 'with-turmoil': '')">
    <GameLayout :hasDock="!isSetup" :hasHand="!isSetup">
      <template #status>
        <StatusBar :viewModel="playerView" :actingPlayer="isPlayerActing" :playerColor="thisPlayer.color" />
      </template>

      <template #players>
        <PlayersStrip :viewModel="playerView" @selectPlayer="onSelectPlayer" />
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
        <ContextTabs :game="game" :selectedTab="selectedTab" :isPlayer="true" :badges="badges" @select="selectTab">
          <template #tableau>
            <PlayerTableau :player="thisPlayer" :actionable="true" />
          </template>
          <template #colonies>
            <FitToBox><ColoniesPanel :colonies="game.colonies" :players="playerView.players" /></FitToBox>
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
            <DeltaProjectBoard :players="playerView.players" />
          </template>
          <template #milestones>
            <FitToBox :maxScale="1.5"><MilestonesAwardsPanel :milestones="game.milestones" :awards="game.awards" :showScores="playerView.players.length > 1" /></FitToBox>
          </template>
          <template #standardProjects>
            <FitToBox :maxScale="1.5"><StandardProjectsPanel /></FitToBox>
          </template>
          <template #log>
            <LogPanel :viewModel="playerView" :step="game.step" @spaceClicked="onSpaceClicked" />
          </template>
        </ContextTabs>
      </template>

      <template #dock>
        <div v-if="game.phase === 'end'" class="prompt-dock-game-over">
          <span v-i18n>This game is over!</span>
          <a :href="'the-end?id=' + playerView.id" v-i18n>Go to game results</a>
        </div>
        <TerraformedBanner v-if="game.isTerraformed" :playerId="playerView.id" />
        <PromptDock ref="promptDock" :playerView="playerView" :hideInput="selectionInput !== undefined" />
        <div class="prompt-dock-footer">
          <a :href="'/spectator?id=' + game.spectatorId" target="_blank" rel="noopener noreferrer" v-i18n>Spectator link</a>
          <PurgeWarning :expectedPurgeTimeMs="game.expectedPurgeTimeMs" />
        </div>
      </template>

      <template #hand>
        <HandDrawer :playerView="playerView" />
      </template>

      <SelectionModal v-if="isSetup" :title="playerView.waitingFor?.title || 'Choose your starting cards'" :resetKey="selectionKey">
        <PlayerSetupView :playerView="playerView" :tileView="tileView" @toggleTileView="cycleTileView()" />
      </SelectionModal>
      <SelectionModal v-else-if="selectionInput !== undefined" :title="selectionInput.title" :resetKey="selectionKey">
        <PlayerInputFactory
          :key="selectionKey"
          :playerView="playerView"
          :playerinput="selectionInput"
          :onsave="submit"
          :showsave="true"
          :showtitle="false" />
      </SelectionModal>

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
import {defineComponent, reactive} from 'vue';

import Board from '@/client/components/Board.vue';
import Turmoil from '@/client/components/turmoil/Turmoil.vue';
import MoonBoard from '@/client/components/moon/MoonBoard.vue';
import PlanetaryTracks from '@/client/components/pathfinders/PlanetaryTracks.vue';
import DeltaProjectBoard from '@/client/components/delta/DeltaProjectBoard.vue';
import LogPanel from '@/client/components/logpanel/LogPanel.vue';
import PlayerSetupView from '@/client/components/PlayerSetupView.vue';
import PurgeWarning from '@/client/components/common/PurgeWarning.vue';
import AppButton from '@/client/components/common/AppButton.vue';
import KeyboardShortcuts from '@/client/components/KeyboardShortcuts.vue';
import TerraformedBanner from '@/client/components/TerraformedBanner.vue';
import PlayerTableau from '@/client/components/PlayerTableau.vue';
import StandardProjectsPanel from '@/client/components/StandardProjectsPanel.vue';
import MilestonesAwardsPanel from '@/client/components/MilestonesAwardsPanel.vue';
import ColoniesPanel from '@/client/components/colonies/ColoniesPanel.vue';
import PlayersStrip from '@/client/components/overview/PlayersStrip.vue';
import GameLayout from '@/client/components/layout/GameLayout.vue';
import StatusBar from '@/client/components/layout/StatusBar.vue';
import ContextTabs from '@/client/components/layout/ContextTabs.vue';
import PromptDock from '@/client/components/layout/PromptDock.vue';
import HandDrawer from '@/client/components/layout/HandDrawer.vue';
import FitToBox from '@/client/components/layout/FitToBox.vue';
import SelectionModal from '@/client/components/layout/SelectionModal.vue';
import CardPreviewComponent from '@/client/components/layout/CardPreview.vue';
import PlayerInputFactory from '@/client/components/PlayerInputFactory.vue';
import {CardPreview, CARD_PREVIEW_KEY} from '@/client/components/card/cardPreview';
import {PlayerInputModel} from '@/common/models/PlayerInputModel';
import {Phase} from '@/common/Phase';
import {ContextTab, ContextTabId, tabForInput, tabsFor} from '@/client/components/layout/contextTabsList';
import {TurnController, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import {GameModel} from '@/common/models/GameModel';
import {PlayerViewModel, PublicPlayerModel} from '@/common/models/PlayerModel';
import {InputResponse} from '@/common/inputs/InputResponse';
import {Color} from '@/common/Color';
import {HomeMixin} from '@/client/mixins/HomeMixin';
import {setDocumentTitle} from '@/client/utils/documentTitle';

type DataModel = {
  /** The player whose tableau is shown in the overlay, if any. */
  shownPlayerColor: Color | undefined;
  controller: TurnController;
  cardPreview: CardPreview;
};

export default defineComponent({
  name: 'PlayerHome',
  mixins: [HomeMixin],
  props: {
    playerView: {
      type: Object as () => PlayerViewModel,
      required: true,
    },
  },
  data(): DataModel {
    const controller = reactive(new TurnController(
      () => this.playerView.waitingFor,
      (response: InputResponse) => this.submit(response)));
    return {
      shownPlayerColor: undefined,
      controller: controller as TurnController,
      cardPreview: new CardPreview(),
    };
  },
  provide() {
    return {
      [TURN_CONTROLLER_KEY as symbol]: this.controller,
      [CARD_PREVIEW_KEY as symbol]: this.cardPreview,
    };
  },
  watch: {
    playerView() {
      this.controller.unfocus();
      if (this.controller.menu !== undefined) {
        this.controller.pendingHint = {};
      }
      const tab = tabForInput(this.controller.waitingFor);
      if (tab !== undefined) {
        this.selectTab(tab);
      }
    },
  },
  computed: {
    thisPlayer(): PublicPlayerModel {
      return this.playerView.thisPlayer;
    },
    game(): GameModel {
      return this.playerView.game;
    },
    /** True before the player has a tableau: corporation and initial card selection. */
    isSetup(): boolean {
      return this.thisPlayer.tableau.length === 0;
    },
    /** The draft or research choice, shown in its own dialog rather than the prompt dock. */
    selectionInput(): PlayerInputModel | undefined {
      const phase = this.game.phase;
      if (phase !== Phase.INITIALDRAFTING && phase !== Phase.DRAFTING && phase !== Phase.RESEARCH) {
        return undefined;
      }
      return this.playerView.waitingFor;
    },
    /** Changes with each new thing to choose. */
    selectionKey(): string {
      return `${this.playerView.requestId ?? ''}`;
    },
    isPlayerActing(): boolean {
      return this.playerView.players.length > 1 && this.playerView.waitingFor !== undefined && !this.playerView.waitingFor.optional;
    },
    shownPlayer(): PublicPlayerModel | undefined {
      return this.playerView.players.find((player) => player.color === this.shownPlayerColor);
    },
    /** Tabs with something the player can do right now. */
    badges(): Array<ContextTabId> {
      const controller = this.controller;
      const badges: Array<ContextTabId> = [];
      if (controller.find('cardAction') !== undefined || controller.find('ceoAction') !== undefined) {
        badges.push('tableau');
      }
      if (controller.find('trade') !== undefined || controller.waitingFor?.type === 'colony') {
        badges.push('colonies');
      }
      if (controller.find('milestone') !== undefined || controller.find('award') !== undefined) {
        badges.push('milestones');
      }
      if (controller.find('standardProject') !== undefined) {
        badges.push('standardProjects');
      }
      if (controller.find('delegate') !== undefined || controller.find('rulingPolicy') !== undefined || controller.waitingFor?.type === 'party') {
        badges.push('turmoil');
      }
      return badges;
    },
  },
  components: {
    Board,
    Turmoil,
    MoonBoard,
    PlanetaryTracks,
    DeltaProjectBoard,
    LogPanel,
    PlayerSetupView,
    PurgeWarning,
    AppButton,
    KeyboardShortcuts,
    TerraformedBanner,
    PlayerTableau,
    StandardProjectsPanel,
    MilestonesAwardsPanel,
    ColoniesPanel,
    PlayersStrip,
    GameLayout,
    StatusBar,
    ContextTabs,
    PromptDock,
    HandDrawer,
    FitToBox,
    SelectionModal,
    CardPreview: CardPreviewComponent,
    PlayerInputFactory,
  },
  methods: {
    contextTabs(): Array<ContextTab> {
      return tabsFor(this.game, true);
    },
    submit(response: InputResponse): void {
      const promptDock = this.$refs.promptDock as {submit: (response: InputResponse) => void} | undefined;
      promptDock?.submit(response);
    },
    onSelectPlayer(color: Color): void {
      if (color === this.thisPlayer.color) {
        this.selectTab('tableau');
        this.shownPlayerColor = undefined;
      } else {
        this.shownPlayerColor = this.shownPlayerColor === color ? undefined : color;
      }
    },
  },
  mounted() {
    setDocumentTitle(this.game.name);
  },
});
</script>
