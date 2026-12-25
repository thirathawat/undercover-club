import type { Player, VoteResult } from 'modules/connection/types';

/** Props of the vote count. */
export interface VoteTallyProps {
  players: Player[];
  /** Votes by player ID, including players who have left since. */
  counts: VoteResult['counts'];
}
