import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from './getLocalVue';
import PlayerHome from '@/client/components/PlayerHome.vue';
import HandDrawer from '@/client/components/layout/HandDrawer.vue';
import PromptDock from '@/client/components/layout/PromptDock.vue';
import ContextTabs from '@/client/components/layout/ContextTabs.vue';
import PlayerSetupView from '@/client/components/PlayerSetupView.vue';
import {fakePlayerViewModel, fakePublicPlayerModel} from './testHelpers';
import {useFakeLocalStorage} from './FakeLocalStorage';
import {CardName} from '@/common/cards/CardName';
import {PlayerViewModel} from '@/common/models/PlayerModel';

function mountHome(playerView: PlayerViewModel) {
  return shallowMount(PlayerHome, {
    ...globalConfig,
    global: {...globalConfig.global, stubs: {GameLayout: false, SelectionModal: false}},
    parentComponent: {
      methods: {
        getVisibilityState: () => true,
        setVisibilityState: () => {},
      },
    },
    props: {playerView},
  });
}

describe('PlayerHome', () => {
  useFakeLocalStorage();

  it('shows the setup view before the player has a tableau', () => {
    const wrapper = mountHome(fakePlayerViewModel());

    expect(wrapper.findComponent(PlayerSetupView).exists()).is.true;
    expect(wrapper.findComponent(PromptDock).exists()).is.false;
    expect(wrapper.findComponent(HandDrawer).exists()).is.false;
  });

  it('shows the game screen once the player has a tableau', () => {
    const thisPlayer = fakePublicPlayerModel({tableau: [{name: CardName.ECOLINE}]});
    const wrapper = mountHome(fakePlayerViewModel({thisPlayer, players: [thisPlayer]}));

    expect(wrapper.findComponent(PlayerSetupView).exists()).is.false;
    expect(wrapper.findComponent(PromptDock).exists()).is.true;
    expect(wrapper.findComponent(HandDrawer).exists()).is.true;
    expect(wrapper.findComponent(ContextTabs).props('selectedTab')).eq('tableau');
  });

  it('marks tabs that have actions', () => {
    const thisPlayer = fakePublicPlayerModel({tableau: [{name: CardName.ECOLINE}]});
    const waitingFor = {
      type: 'or',
      title: 'Take your first action',
      buttonLabel: 'Take action',
      options: [{type: 'option', title: 'Pass for this generation', buttonLabel: 'Pass', actionId: 'pass'}],
    } as const;
    const standardProjects = {
      type: 'projectCard', title: 'Standard projects', buttonLabel: 'Confirm', actionId: 'standardProject',
      cards: [], paymentOptions: {}, microbes: 0, floaters: 0, lunaArchivesScience: 0, seeds: 0, graphene: 0,
      kuiperAsteroids: 0, auroraiData: 0, spireScience: 0,
    } as const;
    const wrapper = mountHome(fakePlayerViewModel({
      thisPlayer,
      players: [thisPlayer],
      waitingFor: {...waitingFor, options: [...waitingFor.options, standardProjects]},
    }));

    expect(wrapper.findComponent(ContextTabs).props('badges')).deep.eq(['standardProjects']);
  });
});
