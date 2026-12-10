import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from './getLocalVue';
import SelectColony from '@/client/components/SelectColony.vue';
import {PlayerViewModel} from '@/common/models/PlayerModel';
import {ColonyName} from '@/common/colonies/ColonyName';
import {SelectColonyResponse} from '@/common/inputs/InputResponse';
import {fakeTurnController} from './actions/fakeTurnController';
import {simpleColonyModel} from '@/common/models/ColonyModel';

describe('SelectColony', () => {
  it('mounts without errors', () => {
    const wrapper = shallowMount(SelectColony, {
      ...globalConfig,
      props: {
        playerView: {} as PlayerViewModel,
        playerinput: {
          title: 'Select a colony',
          buttonLabel: 'Save',
          type: 'colony',
          coloniesModel: [],
        },
        onsave: () => {},
        showsave: true,
        showtitle: true,
      },
    });
    expect(wrapper.exists()).to.be.true;
  });

  for (const run of [
    {hinted: ColonyName.LUNA, expected: [{type: 'colony', colonyName: ColonyName.LUNA}]},
    {hinted: ColonyName.TITAN, expected: []},
  ]) {
    it('answers with the colony the player clicked ' + JSON.stringify(run), () => {
      const {controller, provide} = fakeTurnController();
      controller.pendingHint = {colony: run.hinted};
      const responses: Array<SelectColonyResponse> = [];
      shallowMount(SelectColony, {
        ...globalConfig,
        global: {...globalConfig.global, provide},
        props: {
          playerView: {} as PlayerViewModel,
          playerinput: {
            title: 'Select colony',
            buttonLabel: 'Save',
            type: 'colony',
            coloniesModel: [simpleColonyModel(ColonyName.LUNA)],
          },
          onsave: (response: SelectColonyResponse) => responses.push(response),
          showsave: true,
          showtitle: true,
        },
      });

      expect(responses).deep.eq(run.expected);
    });
  }
});
