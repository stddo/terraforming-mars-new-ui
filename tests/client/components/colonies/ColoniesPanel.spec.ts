import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import ColoniesPanel from '@/client/components/colonies/ColoniesPanel.vue';
import Colony from '@/client/components/colonies/Colony.vue';
import {fakePublicPlayerModel} from '../testHelpers';
import {simpleColonyModel} from '@/common/models/ColonyModel';
import {ColonyName} from '@/common/colonies/ColonyName';

describe('ColoniesPanel', () => {
  it('shows colonies and available fleets', () => {
    const player = fakePublicPlayerModel({fleetSize: 2, tradesThisGeneration: 1});
    const wrapper = shallowMount(ColoniesPanel, {
      ...globalConfig,
      global: {...globalConfig.global, stubs: {ActionTarget: false}},
      props: {colonies: [simpleColonyModel(ColonyName.LUNA), simpleColonyModel(ColonyName.CERES)], players: [player]},
    });

    expect(wrapper.findAllComponents(Colony)).has.length(2);
    expect(wrapper.findAll('.colonies-fleet')).has.length(1);
  });
});
