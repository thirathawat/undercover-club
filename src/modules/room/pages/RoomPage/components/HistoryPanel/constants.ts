import type { HistoryFilter } from './types';

/** Value of a filter menu that hides nothing. */
export const ALL_VALUE = '';

export const SHOW_ALL_FILTER: HistoryFilter = {
  game: ALL_VALUE,
  round: ALL_VALUE,
  playerId: ALL_VALUE,
};
