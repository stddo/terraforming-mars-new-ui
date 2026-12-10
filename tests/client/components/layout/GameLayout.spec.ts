import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import GameLayout from '@/client/components/layout/GameLayout.vue';

describe('GameLayout', () => {
  it('renders every area', () => {
    const wrapper = mount(GameLayout, {
      ...globalConfig,
      slots: {
        status: 'status', players: 'players', board: 'board', context: 'context', dock: 'dock', hand: 'hand',
      },
    });

    for (const area of ['status', 'players', 'board', 'context', 'dock', 'hand']) {
      expect(wrapper.find('.game-layout-' + area).text()).eq(area);
    }
  });

  it('omits the dock and hand when asked', () => {
    const wrapper = mount(GameLayout, {
      ...globalConfig,
      props: {hasDock: false, hasHand: false},
      slots: {dock: 'dock', hand: 'hand'},
    });

    expect(wrapper.find('.game-layout-dock').exists()).is.false;
    expect(wrapper.find('.game-layout-hand').exists()).is.false;
  });
});
