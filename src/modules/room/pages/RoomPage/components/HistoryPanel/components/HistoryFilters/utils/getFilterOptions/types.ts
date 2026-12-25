import type { HistoryEntry } from 'modules/connection/types';

/** Input of `getFilterOptions()`. */
export interface GetFilterOptionsParams {
  history: HistoryEntry[];
  /** Chosen game, or an empty string for all games. */
  game: string;
}

/** Option labels by value. */
export type FilterOptions = ReadonlyMap<string, string>;

/** Options of each filter menu. */
export interface GetFilterOptionsReturn {
  games: FilterOptions;
  /** Rounds of the chosen game, in order. */
  rounds: FilterOptions;
  players: FilterOptions;
}
