<template>
  <div class="action-bar">
    <button v-for="button in buttons"
      :key="button.actionId"
      class="btn action-bar-button"
      :class="button.primary ? 'btn-primary' : ''"
      :disabled="option(button.actionId) === undefined"
      :data-test="'action-' + button.actionId"
      @click="onClick(button.actionId)">
      <span v-i18n>{{ button.label }}</span>
    </button>
  </div>
</template>

<script setup lang="ts">
import {inject} from 'vue';
import {ActionId} from '@/common/inputs/ActionId';
import {MenuOption, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';
import {$t} from '@/client/directives/i18n';

type ActionButton = {
  actionId: ActionId;
  label: string;
  primary: boolean;
};

// Everything else is done by clicking the game object it concerns (cards, colonies, parties, resources…).
const BUTTONS: ReadonlyArray<ActionButton> = [
  {actionId: 'undo', label: 'Undo', primary: false},
  {actionId: 'endTurn', label: 'End Turn', primary: true},
  {actionId: 'pass', label: 'Pass for this generation', primary: true},
];

const controller = inject(TURN_CONTROLLER_KEY, undefined);
const buttons = BUTTONS;

function option(actionId: ActionId): MenuOption | undefined {
  return controller?.find(actionId);
}

function onClick(actionId: ActionId) {
  if (controller === undefined) {
    return;
  }
  if (actionId === 'pass' && !window.confirm($t('Pass for this generation') + '?')) {
    return;
  }
  controller.runSimple(actionId);
}
</script>
