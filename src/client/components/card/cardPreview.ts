import {InjectionKey, reactive} from 'vue';
import {CardModel} from '@/common/models/CardModel';

/** The card under the pointer, and where it is drawn on the screen. */
export type CardPreviewState = {
  card: CardModel | undefined;
  /** The hovered card's on-screen rectangle. */
  rect: DOMRect | undefined;
};

/** Full-size preview of whichever card the pointer is over, shared by every card on the game screen. */
export class CardPreview {
  public readonly state: CardPreviewState = reactive({card: undefined, rect: undefined});

  /* Shows `card` full size beside `rect`. */
  public show(card: CardModel, rect: DOMRect): void {
    this.state.card = card;
    this.state.rect = rect;
  }

  public hide(): void {
    this.state.card = undefined;
    this.state.rect = undefined;
  }
}

export const CARD_PREVIEW_KEY: InjectionKey<CardPreview> = Symbol('cardPreview');
