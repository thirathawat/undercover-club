import type { Player, Room } from 'modules/connection/types';

/** Input of `getPlayerStatus()`. */
export interface GetPlayerStatusParams {
  room: Room;
  /** A player of the same room. */
  player: Player;
}
