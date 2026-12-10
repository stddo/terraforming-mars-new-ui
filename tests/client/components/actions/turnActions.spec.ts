import {expect} from 'chai';
import {TurnController} from '@/client/components/actions/turnActions';
import {InputResponse} from '@/common/inputs/InputResponse';
import {
  AndOptionsModel,
  OrOptionsModel,
  PlayerInputModel,
  SelectCardModel,
  SelectColonyModel,
  SelectOptionModel,
  SelectPartyModel,
  SelectProjectCardToPlayModel,
} from '@/common/models/PlayerInputModel';
import {ActionId} from '@/common/inputs/ActionId';
import {CardName} from '@/common/cards/CardName';
import {ColonyName} from '@/common/colonies/ColonyName';
import {simpleColonyModel} from '@/common/models/ColonyModel';
import {CardModel} from '@/common/models/CardModel';
import {PartyName} from '@/common/turmoil/PartyName';

function option(title: string, actionId?: ActionId): SelectOptionModel {
  return {type: 'option', title, buttonLabel: 'Save', actionId};
}

function projectCards(cards: Array<CardModel>, actionId: ActionId): SelectProjectCardToPlayModel {
  return {
    type: 'projectCard',
    title: 'Play project card',
    buttonLabel: 'Play card',
    actionId,
    cards,
    paymentOptions: {},
    microbes: 0,
    floaters: 0,
    lunaArchivesScience: 0,
    seeds: 0,
    graphene: 0,
    kuiperAsteroids: 0,
    auroraiData: 0,
    spireScience: 0,
  };
}

function selectCard(cards: Array<CardModel>, actionId?: ActionId): SelectCardModel {
  return {
    type: 'card',
    title: 'Perform an action from a played card',
    buttonLabel: 'Take action',
    actionId,
    cards,
    max: 1,
    min: 1,
    showOnlyInLearnerMode: false,
    selectBlueCardAction: true,
    showOwner: false,
    showSelectAll: false,
  };
}

function selectColony(names: Array<ColonyName>, buttonLabel = 'trade'): SelectColonyModel {
  return {type: 'colony', title: 'Select colony', buttonLabel, coloniesModel: names.map(simpleColonyModel)};
}

function trade(colonies: Array<ColonyName>): AndOptionsModel {
  const fees: OrOptionsModel = {
    type: 'or',
    title: 'Pay trade fee',
    buttonLabel: 'Pay',
    options: [option('Pay 3 energy'), option('Pay 9 M€')],
  };
  return {type: 'and', title: 'Trade with a colony tile', buttonLabel: 'Trade', actionId: 'trade', options: [fees, selectColony(colonies)]};
}

function menu(...options: Array<PlayerInputModel>): OrOptionsModel {
  return {type: 'or', title: 'Take your first action', buttonLabel: 'Take action', options};
}

describe('TurnController', () => {
  let waitingFor: PlayerInputModel | undefined;
  let responses: Array<InputResponse>;
  let controller: TurnController;

  beforeEach(() => {
    waitingFor = undefined;
    responses = [];
    controller = new TurnController(() => waitingFor, (response) => responses.push(response));
  });

  it('finds main menu options by action id', () => {
    waitingFor = menu(option('Convert 8 heat into temperature', 'convertHeat'), option('Pass for this generation', 'pass'));

    expect(controller.find('pass')?.index).eq(1);
    expect(controller.find('trade')).is.undefined;
  });

  it('has no menu when the input is not the main menu', () => {
    waitingFor = {type: 'or', title: 'Select one', buttonLabel: 'Save', options: [option('a'), option('b')]};

    expect(controller.menu).is.undefined;
    expect(controller.find('pass')).is.undefined;
  });

  it('has nothing to do when the input is optional', () => {
    waitingFor = {...menu(option('Pass for this generation', 'pass')), optional: true};

    expect(controller.waitingFor).is.undefined;
  });

  it('offers each trade fee for a tradeable colony', () => {
    waitingFor = menu(option('Pass for this generation', 'pass'), trade([ColonyName.LUNA]));

    const actions = controller.colonyActions(ColonyName.LUNA);
    expect(actions.map((action) => action.label)).deep.eq(['Pay 3 energy', 'Pay 9 M€']);

    actions[1].run();

    expect(responses).deep.eq([{
      type: 'or',
      index: 1,
      response: {
        type: 'and',
        responses: [
          {type: 'or', index: 1, response: {type: 'option'}},
          {type: 'colony', colonyName: ColonyName.LUNA},
        ],
      },
    }]);
  });

  it('offers no trade for a colony that is not tradeable', () => {
    waitingFor = menu(trade([ColonyName.LUNA]));

    expect(controller.colonyActions(ColonyName.CERES)).is.empty;
  });

  it('builds a colony through the standard project and remembers the colony', () => {
    waitingFor = menu(projectCards([{name: CardName.BUILD_COLONY_STANDARD_PROJECT}], 'standardProject'));

    const actions = controller.colonyActions(ColonyName.CERES);
    expect(actions).has.length(1);
    actions[0].run();

    expect(responses).is.empty;
    expect(controller.focused?.index).eq(0);
    expect(controller.focused?.hint).deep.eq({card: CardName.BUILD_COLONY_STANDARD_PROJECT});
    expect(controller.pendingHint).deep.eq({colony: ColonyName.CERES});
  });

  it('does not build a colony when Build Colony is disabled', () => {
    waitingFor = menu(projectCards([{name: CardName.BUILD_COLONY_STANDARD_PROJECT, isDisabled: true}], 'standardProject'));

    expect(controller.colonyActions(ColonyName.CERES)).is.empty;
  });

  it('answers a colony prompt directly', () => {
    waitingFor = selectColony([ColonyName.CERES, ColonyName.LUNA], 'Build');

    const actions = controller.colonyActions(ColonyName.LUNA);
    expect(actions.map((action) => action.label)).deep.eq(['Build']);
    actions[0].run();

    expect(responses).deep.eq([{type: 'colony', colonyName: ColonyName.LUNA}]);
    expect(controller.colonyActions(ColonyName.PLUTO)).is.empty;
  });

  it('focuses a playable hand card', () => {
    waitingFor = menu(projectCards([{name: CardName.ANTS}, {name: CardName.BIRDS, isDisabled: true}], 'playCard'));

    expect(controller.handCardActions(CardName.BIRDS)).is.empty;
    controller.handCardActions(CardName.ANTS)[0].run();

    expect(controller.focused?.hint).deep.eq({card: CardName.ANTS});
    expect(controller.hint).deep.eq({card: CardName.ANTS});
  });

  it('runs a blue card action', () => {
    waitingFor = menu(option('Pass for this generation', 'pass'), selectCard([{name: CardName.AI_CENTRAL}], 'cardAction'));

    const actions = controller.playedCardActions(CardName.AI_CENTRAL);
    expect(actions).has.length(1);
    actions[0].run();

    expect(responses).deep.eq([{type: 'or', index: 1, response: {type: 'card', cards: [CardName.AI_CENTRAL]}}]);
    expect(controller.playedCardActions(CardName.ANTS)).is.empty;
  });

  it('claims a milestone', () => {
    const milestones: OrOptionsModel = {
      type: 'or', title: 'Claim a milestone', buttonLabel: 'Save', actionId: 'milestone',
      options: [option('Terraformer'), option('Mayor')],
    };
    waitingFor = menu(milestones);

    controller.milestoneActions('Mayor')[0].run();

    expect(responses).deep.eq([{type: 'or', index: 0, response: {type: 'or', index: 1, response: {type: 'option'}}}]);
    expect(controller.milestoneActions('Gardener')).is.empty;
    expect(controller.awardActions('Mayor')).is.empty;
  });

  it('runs simple options directly and focuses the others', () => {
    waitingFor = menu(
      option('Pass for this generation', 'pass'),
      selectCard([{name: CardName.ANTS}], 'sellPatents'));

    controller.runSimple('sellPatents');
    expect(responses).is.empty;
    expect(controller.focused?.index).eq(1);

    controller.runSimple('pass');
    expect(responses).deep.eq([{type: 'or', index: 0, response: {type: 'option'}}]);
    expect(controller.focused).is.undefined;
  });

  it('sends a delegate to a clicked party', () => {
    const delegate: SelectPartyModel = {
      type: 'party', title: 'Send a delegate in an area (from lobby)', buttonLabel: 'Send delegate', actionId: 'delegate',
      parties: [PartyName.GREENS, PartyName.REDS],
    };
    waitingFor = menu(option('Pass for this generation', 'pass'), delegate);

    expect(controller.partyActions(PartyName.MARS)).is.empty;
    controller.partyActions(PartyName.REDS)[0].run();

    expect(responses).deep.eq([{type: 'or', index: 1, response: {type: 'party', partyName: PartyName.REDS}}]);
  });

  it('answers a party prompt directly', () => {
    waitingFor = {type: 'party', title: 'Select where to send two delegates', buttonLabel: 'Send delegate', parties: [PartyName.GREENS]};

    controller.partyActions(PartyName.GREENS)[0].run();

    expect(responses).deep.eq([{type: 'party', partyName: PartyName.GREENS}]);
  });

  it('uses the ruling policy action', () => {
    waitingFor = menu(option('Pay 10 M€ to gain 2 plants', 'rulingPolicy'));

    controller.rulingPolicyActions()[0].run();

    expect(responses).deep.eq([{type: 'or', index: 0, response: {type: 'option'}}]);
  });
});
