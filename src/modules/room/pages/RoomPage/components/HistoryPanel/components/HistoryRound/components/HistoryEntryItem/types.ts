import type { HistoryEntry } from 'modules/connection/types';

/** Props of one clue in the book. */
export interface HistoryEntryItemProps {
  entry: HistoryEntry;
  /** The viewer gave this clue. */
  isOwn: boolean;
}
