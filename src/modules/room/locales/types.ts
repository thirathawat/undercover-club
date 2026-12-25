/** Numbers in the text that names a round. */
export interface GameRoundParams {
  game: number;
  round: number;
}

/** Numbers in the text about how full the room is. */
export interface LobbyCountParams {
  count: number;
  /** Players the game needs. */
  minimum: number;
}

/** Numbers in a text such as "2 / 3 are ready". */
export interface ProgressParams {
  done: number;
  total: number;
}

/** A White Guy's guess and how it turned out. */
export interface GuessVerdict {
  /** Introduces the guess. */
  label: string;
  text: string;
  correct: boolean;
}
