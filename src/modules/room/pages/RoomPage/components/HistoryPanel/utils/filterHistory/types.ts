import type { HistoryEntry } from 'modules/connection/types';
import type { HistoryFilter } from 'modules/room/pages/RoomPage/components/HistoryPanel/types';

/** Input of `filterHistory()`. */
export interface FilterHistoryParams {
  history: HistoryEntry[];
  filter: HistoryFilter;
}

/** The clues that match, in their original order. */
export type FilterHistoryReturn = HistoryEntry[];
