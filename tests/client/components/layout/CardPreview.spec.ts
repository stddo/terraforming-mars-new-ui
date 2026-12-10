import {mount} from '@vue/test-utils';
import {expect} from 'chai';
import {nextTick} from 'vue';
import {globalConfig} from '../getLocalVue';
import CardPreviewComponent from '@/client/components/layout/CardPreview.vue';
import {CardPreview} from '@/client/components/card/cardPreview';
import {CardName} from '@/common/cards/CardName';

describe('CardPreview', () => {
  it('shows the hovered card until it is hidden', async () => {
    const preview = new CardPreview();
    mount(CardPreviewComponent, {...globalConfig, props: {preview}, attachTo: document.body});
    expect(document.body.querySelector('[data-test=card-preview]')).is.null;

    preview.show({name: CardName.BIRDS, resources: undefined, calculatedCost: 10}, new DOMRect(10, 10, 100, 140));
    await nextTick();
    expect(document.body.querySelector('[data-test=card-preview]')).is.not.null;

    preview.hide();
    await nextTick();
    expect(document.body.querySelector('[data-test=card-preview]')).is.null;
  });
});
