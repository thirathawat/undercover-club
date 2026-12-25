import type { EntryRequest } from 'modules/connection/types';

/** Props of the entry card. */
export interface EntryCardProps {
  isOnline: boolean;
  isBusy: boolean;
  onEnter: (request: EntryRequest) => void;
  /** Room code from an invitation link. */
  invitedCode?: string;
}
