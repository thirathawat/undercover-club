import type { EntryRequest } from 'modules/connection/types';

/** The way into a room the player has chosen. */
export type EntryMode = EntryRequest['type'];

/** Props of the entry page. */
export interface EntryPageProps {
  isOnline: boolean;
  /** An entry request is waiting for its outcome. */
  isBusy: boolean;
  /** The player came here from another page. */
  shouldFocusTitle: boolean;
  onEnter: (request: EntryRequest) => void;
}
