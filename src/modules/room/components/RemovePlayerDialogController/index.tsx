import PopupRenderer from 'common/components/PopupRenderer';
import RemovePlayerDialog from 'modules/room/components/RemovePlayerDialog';
import { RoomPopableKey } from 'modules/room/keys';

/**
 * Shows the question about removing a player while it is open. Mount it once,
 * in the room page.
 *
 * @example States
 * ```tsx
 * <RemovePlayerDialogController />
 * ```
 */
export default function RemovePlayerDialogController() {
  return (
    <PopupRenderer
      popupKey={RoomPopableKey.RemovePlayerDialog}
      Component={RemovePlayerDialog}
    />
  );
}
