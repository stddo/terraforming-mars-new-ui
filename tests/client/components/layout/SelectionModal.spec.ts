import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {globalConfig} from '../getLocalVue';
import SelectionModal from '@/client/components/layout/SelectionModal.vue';

describe('SelectionModal', () => {
  it('minimizes, restores and reopens for a new choice', async () => {
    const wrapper = mount(SelectionModal, {
      ...globalConfig,
      props: {title: 'Select card(s) to buy', resetKey: 'a'},
      slots: {default: '<span class="choice">cards</span>'},
    });
    expect(wrapper.find('.choice').exists()).is.true;

    await wrapper.find('[data-test=selection-modal-minimize]').trigger('click');
    expect(wrapper.find('.choice').exists()).is.false;
    expect(wrapper.find('[data-test=selection-modal-pill]').exists()).is.true;

    await wrapper.find('[data-test=selection-modal-restore]').trigger('click');
    expect(wrapper.find('.choice').exists()).is.true;

    await wrapper.find('[data-test=selection-modal-minimize]').trigger('click');
    await wrapper.setProps({resetKey: 'b'});
    expect(wrapper.find('.choice').exists()).is.true;
  });
});
