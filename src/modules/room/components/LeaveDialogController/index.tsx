import PopupRenderer from 'common/components/PopupRenderer';
import LeaveDialog from 'modules/room/components/LeaveDialog';
import { RoomPopableKey } from 'modules/room/keys';

/**
 * Shows the question about leaving while it is open. Mount it for as long as
 * the player holds the seat; the question closes with it.
 *
 * @example States
 * ```tsx
 * <LeaveDialogController />
 * ```
 */
export default function LeaveDialogController() {
  return (
    <PopupRenderer
      popupKey={RoomPopableKey.LeaveDialog}
      Component={LeaveDialog}
    />
  );
}
