import { Phase, RequestType } from 'modules/connection/constants';
import ConfirmModal from 'modules/room/components/ConfirmModal';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import useRemovePlayerDialog from 'modules/room/hooks/useRemovePlayerDialog';
import * as locales from 'modules/room/locales/dialogs';
import useRemovalTarget from './hooks/useRemovalTarget';
import type { RemovePlayerDialogProps } from './types';

/**
 * Asks before the host removes a player. Props: {@link RemovePlayerDialogProps}.
 * Open it with `useRemovePlayerDialog()`, inside a `RoomContext`.
 *
 * @example States
 * ```tsx
 * <RemovePlayerDialog playerId="p2" onTargetGone={handleTargetGone} />
 * ```
 */
export default function RemovePlayerDialog({
  playerId,
  onTargetGone,
}: RemovePlayerDialogProps) {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const { player } = useRemovalTarget({ playerId, onTargetGone });
  const { closeRemovePlayerDialog } = useRemovePlayerDialog();
  if (!player) {
    return null;
  }

  /** Removes the player the host asked about. */
  const handleConfirm = () =>
    sendCommand({ type: RequestType.RemovePlayer, targetId: player.id });

  return (
    <ConfirmModal
      title={locales.REMOVE_TITLE(player.name)}
      description={
        room.stage.phase === Phase.Lobby
          ? locales.REMOVE_LOBBY_DESCRIPTION
          : locales.REMOVE_GAME_DESCRIPTION
      }
      cancelLabel={locales.REMOVE_CANCEL}
      confirmLabel={locales.REMOVE_CONFIRM}
      pendingTitle={locales.REMOVE_PENDING_TITLE(player.name)}
      pendingLabel={locales.REMOVE_PENDING}
      failureText={locales.REMOVE_FAILURE}
      isConfirmDisabled={isDisabled}
      onConfirm={handleConfirm}
      onClose={closeRemovePlayerDialog}
    />
  );
}
