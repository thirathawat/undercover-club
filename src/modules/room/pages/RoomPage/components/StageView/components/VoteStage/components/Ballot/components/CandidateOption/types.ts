import type { Player } from 'modules/connection/types';

/** Props of one player to vote for. */
export interface CandidateOptionProps {
  player: Player;
  isChosen: boolean;
  isDisabled: boolean;
  /** Called with the player's ID. */
  onChoose: (id: string) => void;
}
