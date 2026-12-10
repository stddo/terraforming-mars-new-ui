import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import PlayerCard from '@/client/components/overview/PlayerCard.vue';
import {fakePublicPlayerModel, fakeViewModel} from '../testHelpers';
import {fakeTurnController} from '../actions/fakeTurnController';

describe('PlayerCard', () => {
  it('shows the player and emits select on click', async () => {
    const player = fakePublicPlayerModel({name: 'Alice'});
    const wrapper = shallowMount(PlayerCard, {
      ...globalConfig,
      props: {player, viewModel: fakeViewModel({players: [player], thisPlayer: player}), firstForGen: true, actionLabel: 'active'},
    });

    expect(wrapper.text()).contains('Alice');
    expect(wrapper.classes()).contains('player-row--active');

    await wrapper.trigger('click');
    expect(wrapper.emitted('select')).has.length(1);
  });

  it('converts heat when the player clicks their own heat', async () => {
    const {provide, controller} = fakeTurnController({
      type: 'or', title: 'Take your next action', buttonLabel: 'Take action',
      options: [{type: 'option', title: 'Convert 8 heat into temperature', buttonLabel: 'Convert heat', actionId: 'convertHeat'}],
    });
    const player = fakePublicPlayerModel({heat: 8});
    const wrapper = shallowMount(PlayerCard, {
      ...globalConfig,
      global: {...globalConfig.global, provide},
      props: {player, viewModel: fakeViewModel({players: [player], thisPlayer: player}), firstForGen: false, actionLabel: 'active'},
    });

    await wrapper.find('[data-test=resource-heat]').trigger('click');

    expect(controller.focused?.index).eq(0);
    expect(wrapper.emitted('select')).is.undefined;
  });
});
