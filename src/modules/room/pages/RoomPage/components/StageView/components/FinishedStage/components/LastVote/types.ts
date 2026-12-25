import type { Player, VoteResult } from 'modules/connection/types';

/** Props of the vote that ended the game. */
export interface LastVoteProps {
  players: Player[];
  result: VoteResult;
}
