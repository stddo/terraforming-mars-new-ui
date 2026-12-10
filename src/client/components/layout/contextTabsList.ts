import {GameModel} from '@/common/models/GameModel';
import {PlayerInputModel} from '@/common/models/PlayerInputModel';

/** A tab of the context panel next to the board. */
export type ContextTabId =
  'tableau' |
  'colonies' |
  'turmoil' |
  'moon' |
  'pathfinders' |
  'delta' |
  'milestones' |
  'standardProjects' |
  'log';

/** A tab and its (translatable) label. */
export type ContextTab = {
  id: ContextTabId;
  label: string;
};

/** The tabs that apply to `game`, in display order. */
export function tabsFor(game: GameModel, isPlayer: boolean): Array<ContextTab> {
  const expansions = game.gameOptions.expansions;
  const tabs: Array<ContextTab> = [];
  if (isPlayer) {
    tabs.push({id: 'tableau', label: 'Played Cards'});
  }
  if (game.colonies.length > 0) {
    tabs.push({id: 'colonies', label: 'Colonies'});
  }
  if (game.turmoil !== undefined) {
    tabs.push({id: 'turmoil', label: 'Turmoil'});
  }
  if (game.moon !== undefined) {
    tabs.push({id: 'moon', label: 'The Moon'});
  }
  if (expansions.pathfinders) {
    tabs.push({id: 'pathfinders', label: 'Pathfinders'});
  }
  if (expansions.deltaProject) {
    tabs.push({id: 'delta', label: 'Delta Project'});
  }
  tabs.push({id: 'milestones', label: 'Milestones & Awards'});
  if (isPlayer) {
    tabs.push({id: 'standardProjects', label: 'Standard Projects'});
  }
  tabs.push({id: 'log', label: 'Game log'});
  return tabs;
}

/** The tab a non-menu input needs to be answered in, if any. */
export function tabForInput(input: PlayerInputModel | undefined): ContextTabId | undefined {
  switch (input?.type) {
  case 'colony':
    return 'colonies';
  case 'party':
  case 'delegate':
  case 'globalEvent':
    return 'turmoil';
  case 'space':
    return input.spaces.length > 0 && input.spaces.every((space) => space.startsWith('m')) ? 'moon' : undefined;
  default:
    return undefined;
  }
}
