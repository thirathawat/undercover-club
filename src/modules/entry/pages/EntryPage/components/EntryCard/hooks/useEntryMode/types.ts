import type { Dispatch, RefObject, SetStateAction } from 'react';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';

/** What `useEntryMode()` gives the entry card. */
export interface UseEntryModeReturn {
  mode: EntryMode;
  setMode: Dispatch<SetStateAction<EntryMode>>;
  startRecovery: () => void;
  cancelRecovery: () => void;
  /** For the heading of the recovery form. */
  recoveryTitleRef: RefObject<HTMLHeadingElement | null>;
  /** For the button that starts recovery. */
  recoverButtonRef: RefObject<HTMLButtonElement | null>;
}
