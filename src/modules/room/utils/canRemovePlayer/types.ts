import type { Player, Room } from 'modules/connection/types';

/** Input of `canRemovePlayer()`. */
export interface CanRemovePlayerParams {
  room: Room;
  /** The player to remove, from the same room. */
  player: Player;
}
