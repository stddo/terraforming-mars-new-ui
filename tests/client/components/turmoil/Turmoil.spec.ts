import {mount, shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import Turmoil from '@/client/components/turmoil/Turmoil.vue';
import {PartyName} from '@/common/turmoil/PartyName';
import {fakePoliticalAgendasModel} from '../testHelpers';
import {fakeTurnController} from '../actions/fakeTurnController';

describe('Turmoil', () => {
  it('mounts without errors', () => {
    const wrapper = shallowMount(Turmoil, {
      ...globalConfig,
      global: {
        ...globalConfig.global,
        mixins: [{
          methods: {
            getVisibilityState: () => true,
            setVisibilityState: () => {},
          },
        }],
      },
      props: {
        turmoil: {
          dominant: PartyName.REDS,
          ruling: PartyName.REDS,
          chairman: undefined,
          parties: [],
          lobby: [],
          reserve: [],
          distant: undefined,
          coming: undefined,
          current: undefined,
          politicalAgendas: fakePoliticalAgendasModel(),
          policyActionUsers: [],
        },
      },
    });
    expect(wrapper.exists()).to.be.true;
  });

  it('sends a delegate when the player clicks a party', async () => {
    const {provide, responses} = fakeTurnController({
      type: 'or', title: 'Take your next action', buttonLabel: 'Take action',
      options: [{type: 'party', title: 'Send a delegate in an area (from lobby)', buttonLabel: 'Send delegate', actionId: 'delegate', parties: [PartyName.GREENS]}],
    });
    const wrapper = mount(Turmoil, {
      ...globalConfig,
      global: {
        ...globalConfig.global,
        provide,
        mixins: [{
          methods: {
            getVisibilityState: () => true,
            setVisibilityState: () => {},
          },
        }],
      },
      attachTo: document.body,
      props: {
        turmoil: {
          dominant: PartyName.REDS,
          ruling: PartyName.REDS,
          chairman: undefined,
          parties: [{name: PartyName.GREENS, partyLeader: undefined, delegates: []}, {name: PartyName.REDS, partyLeader: undefined, delegates: []}],
          lobby: [],
          reserve: [],
          distant: undefined,
          coming: undefined,
          current: undefined,
          politicalAgendas: fakePoliticalAgendasModel(),
          policyActionUsers: [],
        },
      },
    });
    const greens = wrapper.find('[data-test="party-actions-Greens"]');
    expect(greens.classes()).contains('action-target--available');
    expect(wrapper.find('[data-test="party-actions-Reds"]').classes()).not.contains('action-target--available');

    await greens.trigger('click');
    document.body.querySelector<HTMLElement>('[data-test=action-popover-item]')?.click();

    expect(responses).deep.eq([{type: 'or', index: 0, response: {type: 'party', partyName: PartyName.GREENS}}]);
  });
});
