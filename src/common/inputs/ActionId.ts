/**
 * Stable identifier for one option in a player's main action menu.
 *
 * Lets the client find an option without matching on its (translatable) title.
 */
export type ActionId =
  'milestone' |
  'convertPlants' |
  'convertHeat' |
  'rulingPolicy' |
  'cardAction' |
  'ceoAction' |
  'playCard' |
  'trade' |
  'delegate' |
  'endTurn' |
  'award' |
  'standardProject' |
  'pass' |
  'sellPatents' |
  'undo';
