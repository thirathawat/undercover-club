import type { Player } from 'modules/connection/types';

/** Input of `findPlayer()`. */
export interface FindPlayerParams {
  players: Player[];
  id: string;
}

/** What `findPlayer()` returns. */
export type FindPlayerReturn = Player | undefined;
