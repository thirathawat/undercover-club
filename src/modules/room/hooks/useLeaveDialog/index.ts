import useClosePopup from 'common/hooks/useClosePopup';
import useOpenPopup from 'common/hooks/useOpenPopup';
import { RoomPopableKey } from 'modules/room/keys';
import type { UseLeaveDialogReturn } from './types';

/**
 * Opens and closes the question about leaving the room.
 *
 * @returns `openLeaveDialog()` and `closeLeaveDialog()`, new on every render
 *
 * @example
 * ```tsx
 * const { openLeaveDialog } = useLeaveDialog()
 * ```
 */
export default function useLeaveDialog(): UseLeaveDialogReturn {
  const openPopup = useOpenPopup();
  const closePopup = useClosePopup();

  /** Asks the player whether to leave. */
  const openLeaveDialog = () =>
    openPopup({ popupKey: RoomPopableKey.LeaveDialog, componentProps: {} });
  /** Takes the question away, so the player stays. */
  const closeLeaveDialog = () => closePopup(RoomPopableKey.LeaveDialog);

  return { openLeaveDialog, closeLeaveDialog };
}
