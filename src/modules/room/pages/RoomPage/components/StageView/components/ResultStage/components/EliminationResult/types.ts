import type { Player, VoteResult } from 'modules/connection/types';

/** Props of the player who was voted out. */
export interface EliminationResultProps {
  players: Player[];
  eliminated: NonNullable<VoteResult['eliminated']>;
}
