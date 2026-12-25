import type { Player, VoteResult } from 'modules/connection/types';

/** Input of `hasRunoff()`. */
export interface HasRunoffParams {
  players: Player[];
  /** The votes of a tie, by player ID. */
  counts: VoteResult['counts'];
}
