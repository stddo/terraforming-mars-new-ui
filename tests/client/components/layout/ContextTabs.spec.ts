import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import ContextTabs from '@/client/components/layout/ContextTabs.vue';
import {fakeGameModel, fakeGameOptionsModel} from '../testHelpers';
import {simpleColonyModel} from '@/common/models/ColonyModel';
import {ColonyName} from '@/common/colonies/ColonyName';

describe('ContextTabs', () => {
  for (const run of [
    {
      name: 'base game',
      game: fakeGameModel(),
      isPlayer: true,
      expected: ['tableau', 'milestones', 'standardProjects', 'log'],
    },
    {
      name: 'colonies and pathfinders',
      game: fakeGameModel({
        colonies: [simpleColonyModel(ColonyName.LUNA)],
        gameOptions: fakeGameOptionsModel({expansions: {pathfinders: true}}),
      }),
      isPlayer: true,
      expected: ['tableau', 'colonies', 'pathfinders', 'milestones', 'standardProjects', 'log'],
    },
    {
      name: 'spectator',
      game: fakeGameModel(),
      isPlayer: false,
      expected: ['milestones', 'log'],
    },
  ]) {
    it('shows tabs for ' + run.name, () => {
      const wrapper = mount(ContextTabs, {
        ...globalConfig,
        props: {game: run.game, selectedTab: 'milestones', isPlayer: run.isPlayer, badges: []},
      });

      const tabs = wrapper.findAll('[data-test^=tab-]').map((tab) => tab.attributes('data-test'));
      expect(tabs).deep.eq(run.expected.map((id) => 'tab-' + id));
    });
  }

  it('renders the selected tab and badges', () => {
    const wrapper = mount(ContextTabs, {
      ...globalConfig,
      props: {game: fakeGameModel(), selectedTab: 'log', isPlayer: true, badges: ['standardProjects']},
      slots: {
        log: '<div data-test="log-content">log</div>',
        tableau: '<div data-test="tableau-content">tableau</div>',
      },
    });

    expect(wrapper.find('[data-test=log-content]').exists()).is.true;
    expect(wrapper.find('[data-test=tableau-content]').exists()).is.false;
    expect(wrapper.find('[data-test=tab-standardProjects] [data-test=tab-badge]').exists()).is.true;
    expect(wrapper.find('[data-test=tab-log] [data-test=tab-badge]').exists()).is.false;
  });

  it('selects a tab on click', async () => {
    const wrapper = mount(ContextTabs, {
      ...globalConfig,
      props: {game: fakeGameModel(), selectedTab: 'log', isPlayer: true, badges: []},
    });

    await wrapper.find('[data-test=tab-milestones]').trigger('click');

    expect(wrapper.emitted('select')).deep.eq([['milestones']]);
  });

  it('falls back to the first tab when the selected one is missing', () => {
    const wrapper = mount(ContextTabs, {
      ...globalConfig,
      props: {game: fakeGameModel(), selectedTab: 'colonies', isPlayer: true, badges: []},
    });

    expect(wrapper.emitted('select')).deep.eq([['tableau']]);
  });
});
