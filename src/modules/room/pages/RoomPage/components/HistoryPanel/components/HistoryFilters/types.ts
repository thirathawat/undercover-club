import type { HistoryEntry } from 'modules/connection/types';
import type { HistoryFilter } from 'modules/room/pages/RoomPage/components/HistoryPanel/types';

/** Props of the clue filters. */
export interface HistoryFiltersProps {
  history: HistoryEntry[];
  filter: HistoryFilter;
  onChange: (filter: HistoryFilter) => void;
}
