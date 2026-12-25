import { useCallback } from 'react';
import useClosePopup from 'common/hooks/useClosePopup';
import useOpenPopup from 'common/hooks/useOpenPopup';
import type { RemovePlayerDialogProps } from 'modules/room/components/RemovePlayerDialog/types';
import { RoomPopableKey } from 'modules/room/keys';
import type { UseRemovePlayerDialogReturn } from './types';

/**
 * Opens and closes the question about removing a player.
 *
 * @returns `openRemovePlayerDialog()`, new on every render, and
 * `closeRemovePlayerDialog()`, which is stable
 *
 * @example
 * ```tsx
 * const { openRemovePlayerDialog } = useRemovePlayerDialog()
 * openRemovePlayerDialog({ playerId: 'p2', onTargetGone: handleTargetGone })
 * ```
 */
export default function useRemovePlayerDialog(): UseRemovePlayerDialogReturn {
  const openPopup = useOpenPopup();
  const closePopup = useClosePopup();

  /** Asks the host whether to remove the player. */
  const openRemovePlayerDialog = (componentProps: RemovePlayerDialogProps) =>
    openPopup({ popupKey: RoomPopableKey.RemovePlayerDialog, componentProps });
  /** Takes the question away without removing anyone. */
  const closeRemovePlayerDialog = useCallback(
    () => closePopup(RoomPopableKey.RemovePlayerDialog),
    [closePopup],
  );

  return { openRemovePlayerDialog, closeRemovePlayerDialog };
}
