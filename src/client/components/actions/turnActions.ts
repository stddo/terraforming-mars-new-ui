import {InjectionKey} from 'vue';
import {ActionId} from '@/common/inputs/ActionId';
import {InputResponse} from '@/common/inputs/InputResponse';
import {
  AndOptionsModel,
  OrOptionsModel,
  PlayerInputModel,
  SelectCardModel,
  SelectColonyModel,
  SelectProjectCardToPlayModel,
} from '@/common/models/PlayerInputModel';
import {CardName} from '@/common/cards/CardName';
import {ColonyName} from '@/common/colonies/ColonyName';
import {Message} from '@/common/logs/Message';
import {PartyName} from '@/common/turmoil/PartyName';

/**
 * Preferred selections for the next input the player sees.
 *
 * Inputs that support hints (for instance a card to play or a colony) preselect the hinted item.
 */
export type InputHint = {
  card?: CardName;
  colony?: ColonyName;
};

/** One thing the player can do with a clicked game object. */
export type TargetAction = {
  label: string | Message;
  run: () => void;
};

/** An option of the main action menu, with its position in that menu. */
export type MenuOption = {
  index: number;
  input: PlayerInputModel;
};

/** A main-menu option the player chose to fill in on its own, with any preferred selections. */
export type FocusedOption = MenuOption & {
  hint: InputHint;
};

/**
 * Turn state shared by the game screen: what the player is asked for, and ways to answer it.
 *
 * Game objects (colonies, cards, milestones…) ask it which actions apply to them.
 */
export class TurnController {
  /** The main-menu option shown on its own in the prompt dock, if any. */
  public focused: FocusedOption | undefined = undefined;
  /** Preferred selections that carry into the next input from the server. */
  public pendingHint: InputHint = {};

  constructor(
    private readonly getWaitingFor: () => PlayerInputModel | undefined,
    private readonly submitResponse: (response: InputResponse) => void) {
  }

  /** The current input, or undefined when the player has nothing to do. */
  public get waitingFor(): PlayerInputModel | undefined {
    const waitingFor = this.getWaitingFor();
    return waitingFor?.optional ? undefined : waitingFor;
  }

  /** The main action menu, when that is the current input. */
  public get menu(): OrOptionsModel | undefined {
    const waitingFor = this.waitingFor;
    if (waitingFor?.type === 'or' && waitingFor.options.some((option) => option.actionId !== undefined)) {
      return waitingFor;
    }
    return undefined;
  }

  /** The main-menu option with `actionId`, if it is available right now. */
  public find(actionId: ActionId): MenuOption | undefined {
    const menu = this.menu;
    if (menu === undefined) {
      return undefined;
    }
    const index = menu.options.findIndex((option) => option.actionId === actionId);
    return index === -1 ? undefined : {index, input: menu.options[index]};
  }

  /** Sends `response` as the answer to the current input. */
  public submit(response: InputResponse): void {
    this.focused = undefined;
    this.submitResponse(response);
  }

  /** Answers the main menu by choosing `option` and answering it with `response`. */
  public submitOption(option: MenuOption, response: InputResponse): void {
    this.submit({type: 'or', index: option.index, response});
  }

  /** Shows the main-menu option `actionId` on its own, preselecting `hint`. */
  public focus(actionId: ActionId, hint: InputHint = {}): void {
    const option = this.find(actionId);
    if (option !== undefined) {
      this.focused = {...option, hint};
    }
  }

  /** Clears the focused option. */
  public unfocus(): void {
    this.focused = undefined;
  }

  /** The hint for the current input: the focused option's, or the one carried from the last action. */
  public get hint(): InputHint {
    return this.focused?.hint ?? this.pendingHint;
  }

  /** Actions for a colony tile. */
  public colonyActions(colonyName: ColonyName): Array<TargetAction> {
    const actions: Array<TargetAction> = [];
    const waitingFor = this.waitingFor;
    // A non-menu prompt to pick a colony (e.g. after Build Colony) is answered directly.
    if (waitingFor?.type === 'colony') {
      if (waitingFor.coloniesModel.some((colony) => colony.name === colonyName)) {
        actions.push({label: waitingFor.buttonLabel, run: () => this.submit({type: 'colony', colonyName})});
      }
      return actions;
    }

    const trade = this.find('trade');
    if (trade !== undefined && trade.input.type === 'and') {
      const fees = tradeFees(trade.input);
      const colonies = tradeColonies(trade.input);
      if (fees !== undefined && colonies?.coloniesModel.some((colony) => colony.name === colonyName)) {
        fees.options.forEach((fee, feeIndex) => {
          actions.push({
            label: fee.title,
            run: () => this.submitOption(trade, {
              type: 'and',
              responses: [
                {type: 'or', index: feeIndex, response: {type: 'option'}},
                {type: 'colony', colonyName},
              ],
            }),
          });
        });
      }
    }

    const standardProject = this.find('standardProject');
    if (standardProject !== undefined && standardProject.input.type === 'projectCard') {
      const buildColony = standardProject.input.cards.find((card) => card.name === CardName.BUILD_COLONY_STANDARD_PROJECT);
      if (buildColony !== undefined && buildColony.isDisabled !== true) {
        actions.push({
          label: 'Build Colony',
          run: () => {
            this.pendingHint = {colony: colonyName};
            this.focus('standardProject', {card: CardName.BUILD_COLONY_STANDARD_PROJECT});
          },
        });
      }
    }
    return actions;
  }

  /** Actions for a card in the player's hand. */
  public handCardActions(cardName: CardName): Array<TargetAction> {
    const waitingFor = this.waitingFor;
    if (waitingFor?.type === 'projectCard' && isPlayable(waitingFor, cardName)) {
      return [{label: waitingFor.buttonLabel, run: () => this.focusInput(cardName)}];
    }
    const playCard = this.find('playCard');
    if (playCard !== undefined && playCard.input.type === 'projectCard' && isPlayable(playCard.input, cardName)) {
      return [{label: 'Play project card', run: () => this.focus('playCard', {card: cardName})}];
    }
    return [];
  }

  /** Actions for a played card in a tableau: its blue action, or its CEO action. */
  public playedCardActions(cardName: CardName): Array<TargetAction> {
    const waitingFor = this.waitingFor;
    if (waitingFor?.type === 'card' && waitingFor.max === 1 && containsCard(waitingFor, cardName)) {
      return [{label: waitingFor.buttonLabel, run: () => this.submit({type: 'card', cards: [cardName]})}];
    }
    const actions: Array<TargetAction> = [];
    for (const actionId of ['cardAction', 'ceoAction'] as const) {
      const option = this.find(actionId);
      if (option !== undefined && option.input.type === 'card' && containsCard(option.input, cardName)) {
        actions.push({label: option.input.title, run: () => this.submitOption(option, {type: 'card', cards: [cardName]})});
      }
    }
    return actions;
  }

  /** Actions for a standard project card. */
  public standardProjectActions(cardName: CardName): Array<TargetAction> {
    const option = this.find('standardProject');
    if (option !== undefined && option.input.type === 'projectCard' && isPlayable(option.input, cardName)) {
      return [{label: option.input.buttonLabel, run: () => this.focus('standardProject', {card: cardName})}];
    }
    return [];
  }

  /** Actions for a Turmoil party: sending a delegate there. */
  public partyActions(partyName: PartyName): Array<TargetAction> {
    const waitingFor = this.waitingFor;
    // A non-menu prompt to pick a party (e.g. from a card) is answered directly.
    if (waitingFor?.type === 'party') {
      return waitingFor.parties.includes(partyName) ?
        [{label: waitingFor.buttonLabel, run: () => this.submit({type: 'party', partyName})}] :
        [];
    }
    const delegate = this.find('delegate');
    if (delegate?.input.type === 'party' && delegate.input.parties.includes(partyName)) {
      return [{label: delegate.input.title, run: () => this.submitOption(delegate, {type: 'party', partyName})}];
    }
    return [];
  }

  /** Actions for the ruling party's policy: using its action. */
  public rulingPolicyActions(): Array<TargetAction> {
    const policy = this.find('rulingPolicy');
    if (policy === undefined) {
      return [];
    }
    return [{label: policy.input.title, run: () => this.runSimple('rulingPolicy')}];
  }

  /** Actions to claim the milestone `name`. */
  public milestoneActions(name: string): Array<TargetAction> {
    return this.nestedOptionActions('milestone', name);
  }

  /** Actions to fund the award `name`. */
  public awardActions(name: string): Array<TargetAction> {
    return this.nestedOptionActions('award', name);
  }

  /** Runs the simple main-menu option `actionId` (one without further choices). */
  public runSimple(actionId: ActionId): void {
    const option = this.find(actionId);
    if (option === undefined) {
      return;
    }
    if (option.input.type === 'option') {
      this.submitOption(option, {type: 'option'});
    } else {
      this.focus(actionId);
    }
  }

  /** Focuses the input that is waiting (not the main menu), preselecting `cardName`. */
  private focusInput(cardName: CardName): void {
    this.pendingHint = {card: cardName};
  }

  /** Actions for the child named `name` of the main-menu OrOptions `actionId`, like a milestone. */
  private nestedOptionActions(actionId: 'milestone' | 'award', name: string): Array<TargetAction> {
    const option = this.find(actionId);
    if (option === undefined || option.input.type !== 'or') {
      return [];
    }
    const childIndex = option.input.options.findIndex((child) => child.title === name);
    if (childIndex === -1) {
      return [];
    }
    return [{
      label: option.input.title,
      run: () => this.submitOption(option, {type: 'or', index: childIndex, response: {type: 'option'}}),
    }];
  }
}

function isPlayable(input: SelectProjectCardToPlayModel, cardName: CardName): boolean {
  return input.cards.some((card) => card.name === cardName && card.isDisabled !== true);
}

function containsCard(input: SelectCardModel, cardName: CardName): boolean {
  return input.cards.some((card) => card.name === cardName && card.isDisabled !== true);
}

/** The "Pay trade fee" choice of a trade action. */
function tradeFees(trade: AndOptionsModel): OrOptionsModel | undefined {
  const fees = trade.options.find((option) => option.type === 'or');
  return fees?.type === 'or' ? fees : undefined;
}

/** The colony choice of a trade action. */
function tradeColonies(trade: AndOptionsModel): SelectColonyModel | undefined {
  const colonies = trade.options.find((option) => option.type === 'colony');
  return colonies?.type === 'colony' ? colonies : undefined;
}

/** Injection key for the game screen's `TurnController`. */
export const TURN_CONTROLLER_KEY: InjectionKey<TurnController> = Symbol('TurnController');
