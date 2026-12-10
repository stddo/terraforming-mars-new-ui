import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import PlayersStrip from '@/client/components/overview/PlayersStrip.vue';
import PlayerCard from '@/client/components/overview/PlayerCard.vue';
import {fakePublicPlayerModel, fakeViewModel} from '../testHelpers';

describe('PlayersStrip', () => {
  it('shows every player in turn order and reports clicks', () => {
    const red = fakePublicPlayerModel({color: 'red', name: 'red'});
    const blue = fakePublicPlayerModel({color: 'blue', name: 'blue'});
    const viewModel = fakeViewModel({players: [red, blue], thisPlayer: blue});
    const wrapper = shallowMount(PlayersStrip, {...globalConfig, props: {viewModel}});

    const cards = wrapper.findAllComponents(PlayerCard);
    expect(cards.map((card) => card.props('player').color)).deep.eq(['red', 'blue']);
    expect(cards.map((card) => card.props('firstForGen'))).deep.eq([true, false]);

    cards[0].vm.$emit('select');
    expect(wrapper.emitted('selectPlayer')).deep.eq([['red']]);
  });
});
