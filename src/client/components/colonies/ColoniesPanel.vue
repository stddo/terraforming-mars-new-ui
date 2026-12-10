<template>
  <div class="colonies-panel">
    <div class="colonies-fleets-cont">
      <div class="colonies-player-fleets" v-for="player in players" :key="player.color">
        <div :class="'colonies-fleet colonies-fleet-' + player.color" v-for="idx in availableFleets(player)" :key="idx"></div>
      </div>
    </div>
    <div class="player-home-colony-cont">
      <div class="colonies-panel-row" v-for="(row, index) in rows" :key="index">
        <div class="player-home-colony" v-for="colony in row" :key="colony.name">
          <ActionTarget :actions="actionsFor(colony.name)">
            <Colony :colony="colony" :active="colony.isActive" />
          </ActionTarget>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, inject} from 'vue';
import {ColonyModel} from '@/common/models/ColonyModel';
import {PublicPlayerModel} from '@/common/models/PlayerModel';
import {ColonyName} from '@/common/colonies/ColonyName';
import {range} from '@/common/utils/utils';
import {TargetAction, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import Colony from '@/client/components/colonies/Colony.vue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import {balancedRows} from '@/client/components/layout/balancedRows';

const props = defineProps<{
  colonies: ReadonlyArray<ColonyModel>;
  players: ReadonlyArray<PublicPlayerModel>;
}>();

/** The colony tiles, at most three to a row, with rows as even as possible. */
const rows = computed(() => balancedRows(props.colonies, 3));

const controller = inject(TURN_CONTROLLER_KEY, undefined);

function availableFleets(player: PublicPlayerModel): Array<number> {
  return range(Math.max(0, player.fleetSize - player.tradesThisGeneration));
}

function actionsFor(colonyName: ColonyName): ReadonlyArray<TargetAction> {
  return controller?.colonyActions(colonyName) ?? [];
}
</script>
