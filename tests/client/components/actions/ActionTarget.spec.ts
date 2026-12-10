import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {nextTick} from 'vue';
import {globalConfig} from '../getLocalVue';
import ActionTarget from '@/client/components/actions/ActionTarget.vue';
import {TargetAction} from '@/client/components/actions/turnActions';

describe('ActionTarget', () => {
  it('does not open without actions', async () => {
    const wrapper = mount(ActionTarget, {
      ...globalConfig,
      props: {actions: []},
      slots: {default: '<span>colony</span>'},
    });

    await wrapper.trigger('click');

    expect(wrapper.classes()).not.contains('action-target--available');
    expect(document.body.querySelector('[data-test=action-popover]')).is.null;
  });

  it('lists actions on click and runs the chosen one', async () => {
    const ran: Array<string> = [];
    const actions: Array<TargetAction> = [
      {label: 'Trade', run: () => ran.push('trade')},
      {label: 'Build Colony', run: () => ran.push('build')},
    ];
    const wrapper = mount(ActionTarget, {
      ...globalConfig,
      props: {actions},
      slots: {default: '<span>colony</span>'},
      attachTo: document.body,
    });
    expect(wrapper.classes()).contains('action-target--available');

    await wrapper.trigger('click');
    const items = Array.from(document.body.querySelectorAll<HTMLElement>('[data-test=action-popover-item]'));
    expect(items.map((item) => item.textContent?.trim())).deep.eq(['Trade', 'Build Colony']);

    items[1].click();
    await nextTick();

    expect(ran).deep.eq(['build']);
    expect(document.body.querySelector('[data-test=action-popover]')).is.null;
  });
});
