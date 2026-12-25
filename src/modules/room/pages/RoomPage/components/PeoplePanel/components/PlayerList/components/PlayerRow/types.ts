import type { Player } from 'modules/connection/types';

/** Props of one player in the list. */
export interface PlayerRowProps {
  player: Player;
  /** Called with the player's ID. */
  onRemove: (playerId: string) => void;
}
