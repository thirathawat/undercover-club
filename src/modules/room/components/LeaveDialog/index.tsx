import ConfirmModal from 'common/components/ConfirmModal';
import useLeaveDialog from 'modules/room/hooks/useLeaveDialog';
import * as locales from 'modules/room/locales';
import useLeaveDialogInfo from './hooks/useLeaveDialogInfo';
import useLeaveRoom from './hooks/useLeaveRoom';

/**
 * Asks before the player gives up their seat. Open it with `useLeaveDialog()`.
 *
 * Leaving is blocked while the server is out of reach or busy.
 *
 * @example States
 * ```tsx
 * <LeaveDialog />
 * ```
 */
export default function LeaveDialog() {
  const { isConfirmDisabled } = useLeaveDialogInfo();
  const { leaveRoom } = useLeaveRoom();
  const { closeLeaveDialog } = useLeaveDialog();

  return (
    <ConfirmModal
      title={locales.LEAVE_TITLE}
      description={locales.LEAVE_DESCRIPTION}
      cancelLabel={locales.LEAVE_CANCEL}
      confirmLabel={locales.LEAVE_CONFIRM}
      pendingLabel={locales.LEAVE_PENDING}
      failureText={locales.LEAVE_FAILURE}
      isConfirmDisabled={isConfirmDisabled}
      onConfirm={leaveRoom}
      onClose={closeLeaveDialog}
    />
  );
}
