<template>
  <div class="wf-component wf-component--select-card">
    <div v-if="showtitle === true" class="nofloat wf-component-title">{{ $t(playerinput.title) }}</div>
    <label v-for="colony in (playerinput.coloniesModel || [])" class="cardbox" :key="colony.name">
      <input type="radio" v-model="selectedColony" :value="colony.name">
      <Colony :colony="colony" :fadeMarker="playerinput.buttonLabel === 'Build'" />
    </label>
    <div v-if="showsave === true" class="nofloat">
      <AppButton @click="saveData" :title="playerinput.buttonLabel" :disabled="!canSave()" />
    </div>
  </div>
</template>
<script lang="ts">
import {defineComponent, inject} from 'vue';
import Colony from '@/client/components/colonies/Colony.vue';
import AppButton from '@/client/components/common/AppButton.vue';
import {SelectColonyModel} from '@/common/models/PlayerInputModel';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {SelectColonyResponse} from '@/common/inputs/InputResponse';
import {ColonyName} from '@/common/colonies/ColonyName';
import {InputHint, TURN_CONTROLLER_KEY} from '@/client/components/actions/turnActions';

type DataModel = {
  selectedColony: ColonyName | undefined,
};

export default defineComponent({
  name: 'SelectColony',
  props: {
    playerView: {
      type: Object as () => PlayerViewModel,
      required: true,
    },
    playerinput: {
      type: Object as () => SelectColonyModel,
      required: true,
    },
    onsave: {
      type: Function as unknown as () => (out: SelectColonyResponse) => void,
      required: true,
    },
    showsave: {
      type: Boolean,
    },
    showtitle: {
      type: Boolean,
    },
  },
  setup() {
    const hint: InputHint = {...inject(TURN_CONTROLLER_KEY, undefined)?.hint};
    return {initialHint: hint};
  },
  data(): DataModel {
    return {
      selectedColony: undefined,
    };
  },
  mounted() {
    // A colony the player already clicked on is answered without asking again.
    const hinted = this.initialHint.colony;
    if ((this.playerinput.coloniesModel ?? []).some((colony) => colony.name === hinted)) {
      this.selectedColony = hinted;
      this.saveData();
    }
  },
  components: {
    Colony,
    AppButton,
  },
  methods: {
    canSave() {
      return this.selectedColony !== undefined;
    },
    saveData() {
      if (this.selectedColony !== undefined) {
        this.onsave({type: 'colony', colonyName: this.selectedColony});
      }
    },
  },
});
</script>
