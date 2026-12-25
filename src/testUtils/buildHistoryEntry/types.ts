import type { HistoryEntry } from 'modules/connection/types';

/** The ID, and anything that should differ from the default. */
export type BuildHistoryEntryParams = Pick<HistoryEntry, 'id'> &
  Partial<HistoryEntry>;
