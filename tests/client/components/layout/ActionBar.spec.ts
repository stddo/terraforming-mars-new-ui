import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import ActionBar from '@/client/components/layout/ActionBar.vue';
import {fakeTurnController} from '../actions/fakeTurnController';
import {OrOptionsModel} from '@/common/models/PlayerInputModel';

const MENU: OrOptionsModel = {
  type: 'or',
  title: 'Take your next action',
  buttonLabel: 'Take action',
  options: [
    {type: 'option', title: 'Undo last action', buttonLabel: 'Undo', actionId: 'undo'},
    {type: 'option', title: 'End Turn', buttonLabel: 'End', actionId: 'endTurn'},
  ],
};

describe('ActionBar', () => {
  it('enables only the available actions', () => {
    const {provide} = fakeTurnController(MENU);
    const wrapper = mount(ActionBar, {...globalConfig, global: {...globalConfig.global, provide}});

    expect(wrapper.find('[data-test=action-undo]').attributes('disabled')).is.undefined;
    expect(wrapper.find('[data-test=action-convertHeat]').exists()).is.false;
    expect(wrapper.find('[data-test=action-pass]').attributes('disabled')).is.not.undefined;
  });

  it('runs an action on click', async () => {
    const {provide, responses} = fakeTurnController(MENU);
    const wrapper = mount(ActionBar, {...globalConfig, global: {...globalConfig.global, provide}});

    await wrapper.find('[data-test=action-endTurn]').trigger('click');

    expect(responses).deep.eq([{type: 'or', index: 1, response: {type: 'option'}}]);
  });
});
