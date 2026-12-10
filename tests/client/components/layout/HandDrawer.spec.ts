import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import HandDrawer from '@/client/components/layout/HandDrawer.vue';
import CardSortButtons from '@/client/components/CardSortButtons.vue';
import SortableCards from '@/client/components/SortableCards.vue';
import {fakePlayerViewModel} from '../testHelpers';
import {CardName} from '@/common/cards/CardName';

describe('HandDrawer', () => {
  it('shows prelude, CEO and project cards together', () => {
    const playerView = fakePlayerViewModel({
      preludeCardsInHand: [{name: CardName.DONATION}],
      cardsInHand: [{name: CardName.ANTS}],
    });
    const wrapper = shallowMount(HandDrawer, {...globalConfig, props: {playerView}});

    expect(wrapper.findComponent(SortableCards).props('cards').map((card) => card.name)).deep.eq([CardName.DONATION, CardName.ANTS]);
  });

  it('sort buttons sort the hand', async () => {
    const playerView = fakePlayerViewModel({cardsInHand: [{name: CardName.ANTS}]});
    const wrapper = shallowMount(HandDrawer, {...globalConfig, props: {playerView}});

    wrapper.findComponent(CardSortButtons).vm.$emit('update:sortOrder', {key: 'vp', reversed: false});
    await wrapper.vm.$nextTick();

    expect(wrapper.findComponent(SortableCards).props('sortOrder')).deep.eq({key: 'vp', reversed: false});
  });
});
