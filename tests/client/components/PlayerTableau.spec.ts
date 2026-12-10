import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from './getLocalVue';
import PlayerTableau from '@/client/components/PlayerTableau.vue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import {fakePublicPlayerModel} from './testHelpers';
import {fakeTurnController} from './actions/fakeTurnController';
import {CardName} from '@/common/cards/CardName';
import {OrOptionsModel} from '@/common/models/PlayerInputModel';

const MENU: OrOptionsModel = {
  type: 'or',
  title: 'Take your next action',
  buttonLabel: 'Take action',
  options: [{
    type: 'card', title: 'Perform an action from a played card', buttonLabel: 'Take action', actionId: 'cardAction',
    cards: [{name: CardName.AI_CENTRAL}], max: 1, min: 1,
    showOnlyInLearnerMode: false, selectBlueCardAction: true, showOwner: false, showSelectAll: false,
  }],
};

describe('PlayerTableau', () => {
  for (const run of [
    {actionable: true, expected: 1},
    {actionable: false, expected: 0},
  ]) {
    it('offers card actions ' + JSON.stringify(run), () => {
      const {provide} = fakeTurnController(MENU);
      const player = fakePublicPlayerModel({tableau: [{name: CardName.ECOLINE}, {name: CardName.AI_CENTRAL}]});
      const wrapper = shallowMount(PlayerTableau, {
        ...globalConfig,
        global: {...globalConfig.global, provide},
        props: {player, actionable: run.actionable},
      });

      const targets = wrapper.findAllComponents(ActionTarget);
      expect(targets.map((target) => target.props('actions').length)).deep.eq([0, run.expected]);
    });
  }
});
