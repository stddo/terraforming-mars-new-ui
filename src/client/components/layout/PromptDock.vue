<template>
  <div class="prompt-dock" :class="{'prompt-dock--acting': controller.waitingFor !== undefined}">
    <div class="prompt-dock-status" data-test="prompt-status">
      <template v-if="controller.menu !== undefined">
        <span v-i18n>{{ controller.menu.title }}</span>
      </template>
    </div>

    <ActionBar v-if="controller.menu !== undefined" />

    <div v-if="focused !== undefined" class="prompt-dock-focused" data-test="focused-option">
      <div class="prompt-dock-focused-header">
        <button class="btn btn-sm prompt-dock-cancel" data-test="cancel-focus" @click="controller.unfocus()" v-i18n>Cancel</button>
      </div>
      <PlayerInputFactory
        :key="focusKey"
        :playerView="playerView"
        :playerinput="focused.input"
        :onsave="onFocusedSave"
        :showsave="true"
        :showtitle="true" />
    </div>

    <div v-if="controller.menu !== undefined && focused === undefined" class="prompt-dock-hint" v-i18n>
      Click a highlighted card, colony, party, project, milestone or resource to act on it.
    </div>

    <div class="prompt-dock-input">
      <WaitingFor
        ref="waitingFor"
        :key="pendingHintKey"
        v-if="playerView.game.phase !== 'end'"
        :playerView="playerView"
        :waitingfor="playerView.waitingFor"
        :requestId="playerView.requestId"
        :showInput="showInput" />
    </div>
  </div>
</template>

<script setup lang="ts">
import {computed, inject, ref} from 'vue';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {InputResponse} from '@/common/inputs/InputResponse';
import {TurnController, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import WaitingFor from '@/client/components/WaitingFor.vue';
import PlayerInputFactory from '@/client/components/PlayerInputFactory.vue';
import ActionBar from '@/client/components/layout/ActionBar.vue';

const props = defineProps<{
  playerView: PlayerViewModel;
  /** True when the current input is shown elsewhere, such as the selection dialog. */
  hideInput?: boolean;
}>();

const injected = inject(TURN_CONTROLLER_KEY);
if (injected === undefined) {
  throw new Error('PromptDock needs a TurnController');
}
const controller: TurnController = injected;

const waitingFor = ref<InstanceType<typeof WaitingFor> | undefined>(undefined);

const focused = computed(() => controller.focused);
/** Changes with each focus, so a new focus starts a fresh input. */
const focusKey = computed(() => {
  const value = focused.value;
  return value === undefined ? '' : `${value.index}-${value.hint.card ?? ''}-${value.hint.colony ?? ''}`;
});

/** Changes when a clicked object asks the current input to preselect something, so the input starts fresh. */
const pendingHintKey = computed(() => `${controller.pendingHint.card ?? ''}-${controller.pendingHint.colony ?? ''}`);

/** The main menu itself is never shown: its options are reached through the game objects. */
const showInput = computed(() => focused.value === undefined && controller.menu === undefined && props.hideInput !== true);

function onFocusedSave(response: InputResponse) {
  const value = focused.value;
  if (value !== undefined) {
    controller.submitOption(value, response);
  }
}

/** Sends `response` to the server as the answer to the current input. */
function submit(response: InputResponse) {
  waitingFor.value?.onsave(response);
}

defineExpose({submit});
</script>
