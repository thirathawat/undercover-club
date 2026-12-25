import type { RemovePlayerDialogProps } from 'modules/room/components/RemovePlayerDialog/types';

/** What `useRemovePlayerDialog()` gives. */
export interface UseRemovePlayerDialogReturn {
  openRemovePlayerDialog: (componentProps: RemovePlayerDialogProps) => void;
  /** Stable across renders. */
  closeRemovePlayerDialog: () => void;
}
