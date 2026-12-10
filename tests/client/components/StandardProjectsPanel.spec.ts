import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from './getLocalVue';
import StandardProjectsPanel from '@/client/components/StandardProjectsPanel.vue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import Card from '@/client/components/card/Card.vue';
import {fakeTurnController} from './actions/fakeTurnController';
import {CardName} from '@/common/cards/CardName';

describe('StandardProjectsPanel', () => {
  it('shows the basic standard projects when none are offered', () => {
    const {provide} = fakeTurnController(undefined);
    const wrapper = shallowMount(StandardProjectsPanel, {...globalConfig, global: {...globalConfig.global, provide, stubs: {ActionTarget: false}}});

    const names = wrapper.findAllComponents(Card).map((card) => card.props('card').name);
    expect(names[0]).eq(CardName.SELL_PATENTS_STANDARD_PROJECT);
    expect(names).contains(CardName.CITY_STANDARD_PROJECT);
    expect(wrapper.findAllComponents(ActionTarget).every((target) => target.props('actions').length === 0)).is.true;
  });
});
