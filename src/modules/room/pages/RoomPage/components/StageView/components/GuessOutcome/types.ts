import type { VoteResult } from 'modules/connection/types';

/** Props of the White Guy's guess. */
export interface GuessOutcomeProps {
  /** Introduces the guess. */
  label: string;
  guess: NonNullable<VoteResult['guess']>;
}
