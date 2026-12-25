import type { EntryRequest } from 'modules/connection/types';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';

/** Props of the entry form. */
export interface EntryFormProps {
  mode: EntryMode;
  isOnline: boolean;
  isBusy: boolean;
  onEnter: (request: EntryRequest) => void;
  /** Fills in the room code. */
  invitedCode?: string;
}
