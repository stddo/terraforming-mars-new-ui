import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import PromptDock from '@/client/components/layout/PromptDock.vue';
import WaitingFor from '@/client/components/WaitingFor.vue';
import PlayerInputFactory from '@/client/components/PlayerInputFactory.vue';
import {fakePlayerViewModel} from '../testHelpers';
import {fakeTurnController} from '../actions/fakeTurnController';
import {OrOptionsModel} from '@/common/models/PlayerInputModel';

const MENU: OrOptionsModel = {
  type: 'or',
  title: 'Take your next action',
  buttonLabel: 'Take action',
  options: [
    {type: 'option', title: 'Pass for this generation', buttonLabel: 'Pass', actionId: 'pass'},
    {type: 'option', title: 'Convert 8 heat into temperature', buttonLabel: 'Convert heat', actionId: 'convertHeat'},
  ],
};

describe('PromptDock', () => {
  it('never shows the main menu itself', () => {
    const {provide} = fakeTurnController(MENU);
    const wrapper = shallowMount(PromptDock, {
      ...globalConfig,
      global: {...globalConfig.global, provide},
      props: {playerView: fakePlayerViewModel({waitingFor: MENU})},
    });

    expect(wrapper.findComponent(WaitingFor).props('showInput')).is.false;
  });

  it('shows a focused option on its own and answers through the menu', async () => {
    const {provide, controller, responses} = fakeTurnController(MENU);
    const wrapper = shallowMount(PromptDock, {
      ...globalConfig,
      global: {...globalConfig.global, provide},
      props: {playerView: fakePlayerViewModel({waitingFor: MENU})},
    });

    controller.focus('convertHeat');
    await wrapper.vm.$nextTick();

    const factory = wrapper.findComponent(PlayerInputFactory);
    expect(factory.props('playerinput')).deep.eq(MENU.options[1]);
    factory.props('onsave')({type: 'option'});

    expect(responses).deep.eq([{type: 'or', index: 1, response: {type: 'option'}}]);
  });
});
