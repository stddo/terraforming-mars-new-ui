import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import FitToBox from '@/client/components/layout/FitToBox.vue';

describe('FitToBox', () => {
  it('renders its content', () => {
    const wrapper = mount(FitToBox, {...globalConfig, slots: {default: '<span data-test="content">board</span>'}});

    expect(wrapper.find('[data-test=content]').exists()).is.true;
  });
});
