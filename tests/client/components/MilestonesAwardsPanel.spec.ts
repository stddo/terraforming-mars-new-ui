import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from './getLocalVue';
import MilestonesAwardsPanel from '@/client/components/MilestonesAwardsPanel.vue';
import {fakeTurnController} from './actions/fakeTurnController';
import {OrOptionsModel} from '@/common/models/PlayerInputModel';
import {ClaimedMilestoneModel} from '@/common/models/ClaimedMilestoneModel';
import Milestone from '@/client/components/Milestone.vue';

const MENU: OrOptionsModel = {
  type: 'or',
  title: 'Take your next action',
  buttonLabel: 'Take action',
  options: [{
    type: 'or', title: 'Claim a milestone', buttonLabel: 'Save', actionId: 'milestone',
    options: [{type: 'option', title: 'Mayor', buttonLabel: 'Claim'}],
  }],
};

describe('MilestonesAwardsPanel', () => {
  it('claims a milestone by clicking it', async () => {
    const {provide, responses} = fakeTurnController(MENU);
    const milestones = [{name: 'Mayor', scores: []}, {name: 'Builder', scores: []}] as unknown as Array<ClaimedMilestoneModel>;
    const wrapper = mount(MilestonesAwardsPanel, {
      ...globalConfig,
      global: {...globalConfig.global, provide},
      attachTo: document.body,
      props: {milestones, awards: [], showScores: true},
    });

    const targets = wrapper.findAll('[data-test=claim-milestone]');
    expect(targets.map((target) => target.classes().includes('action-target--available'))).deep.eq([true, false]);
    expect(wrapper.findAllComponents(Milestone).map((milestone) => milestone.props('showDescription'))).deep.eq([true, true]);

    await targets[0].trigger('click');
    document.body.querySelector<HTMLElement>('[data-test=action-popover-item]')?.click();

    expect(responses).deep.eq([{type: 'or', index: 0, response: {type: 'or', index: 0, response: {type: 'option'}}}]);
  });
});
