import {shallowMount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import StatusBar from '@/client/components/layout/StatusBar.vue';
import {fakeGameModel, fakeViewModel} from '../testHelpers';

describe('StatusBar', () => {
  it('shows the generation', () => {
    const viewModel = fakeViewModel({game: fakeGameModel({generation: 7})});
    const wrapper = shallowMount(StatusBar, {...globalConfig, props: {viewModel, actingPlayer: false}});

    expect(wrapper.find('[data-test=generation]').text()).eq('7');
  });
});
