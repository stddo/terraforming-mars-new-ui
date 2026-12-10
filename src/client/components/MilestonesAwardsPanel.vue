<template>
  <div class="milestones-awards-panel">
    <div class="milestones">
      <div class="ma-title">
        <span class="ma-clickable" v-i18n>Milestones</span>
        <span v-for="milestone in claimedMilestones" :key="milestone.name" class="milestone-award-inline paid" :title="milestone.playerName">
          <span v-i18n>{{ milestone.name }}</span>
          <span class="ma-player-cube"><i :class="'board-cube board-cube--'+milestone.color"></i></span>
        </span>
        <span v-for="(price, index) in milestonePrices" :key="index" class="milestone-award-inline unpaid">
          <div class="milestone-award-price">{{ price }}</div>
        </span>
      </div>
      <div class="milestones-awards-row">
        <ActionTarget v-for="milestone in milestones"
          :key="milestone.name"
          :actions="controller?.milestoneActions(milestone.name) ?? []"
          data-test="claim-milestone">
          <Milestone :milestone="milestone" :showScores="showScores" :showDescription="true" />
        </ActionTarget>
      </div>
    </div>
    <div class="awards">
      <div class="ma-title">
        <span class="ma-clickable awards-padding" v-i18n>Awards</span>
        <span v-for="award in fundedAwards" :key="award.name" class="milestone-award-inline paid" :title="award.playerName">
          <span v-i18n>{{ award.name }}</span>
          <span class="ma-player-cube"><i :class="'board-cube board-cube--'+award.color"></i></span>
        </span>
        <span v-for="price in awardPrices" :key="price" class="milestone-award-inline unpaid">
          <div class="milestone-award-price">{{ price }}</div>
        </span>
      </div>
      <div class="milestones-awards-row">
        <ActionTarget v-for="award in awards"
          :key="award.name"
          :actions="controller?.awardActions(award.name) ?? []"
          data-test="fund-award">
          <Award :award="award" :showScores="showScores" :showDescription="true" />
        </ActionTarget>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, inject} from 'vue';
import {ClaimedMilestoneModel} from '@/common/models/ClaimedMilestoneModel';
import {FundedAwardModel} from '@/common/models/FundedAwardModel';
import {AWARD_COSTS, MAX_MILESTONES, MILESTONE_COST} from '@/common/constants';
import {TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import Milestone from '@/client/components/Milestone.vue';
import Award from '@/client/components/Award.vue';

const props = defineProps<{
  milestones: ReadonlyArray<ClaimedMilestoneModel>;
  awards: ReadonlyArray<FundedAwardModel>;
  showScores: boolean;
}>();

const controller = inject(TURN_CONTROLLER_KEY, undefined);

const claimedMilestones = computed(() => props.milestones.filter((milestone) => milestone.playerName));
const fundedAwards = computed(() => props.awards.filter((award) => award.playerName));
/** The cost of each milestone still unclaimed. */
const milestonePrices = computed(() => Array(Math.max(MAX_MILESTONES - claimedMilestones.value.length, 0)).fill(MILESTONE_COST));
/** The cost of each award still unfunded, in funding order. */
const awardPrices = computed(() => AWARD_COSTS.slice(fundedAwards.value.length));
</script>
