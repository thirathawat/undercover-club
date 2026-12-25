import type { HistoryEntry } from 'modules/connection/types';

/** Values of the filter menus; an empty string means "all". */
export interface HistoryFilter {
  game: string;
  round: string;
  playerId: string;
}

/** Clues of one round, oldest first. */
export interface HistoryRoundGroup {
  key: string;
  game: number;
  round: number;
  entries: HistoryEntry[];
}
