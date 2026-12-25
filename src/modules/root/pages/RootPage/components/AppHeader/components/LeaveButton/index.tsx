import { LogOut } from 'lucide-react';
import IconButton from 'common/components/IconButton';
import * as locales from 'modules/root/pages/RootPage/locales';
import useLeaveDialog from 'modules/room/hooks/useLeaveDialog';

/**
 * Asks whether the player really wants to leave the room.
 *
 * @example States
 * ```tsx
 * <LeaveButton />
 * ```
 */
export default function LeaveButton() {
  const { openLeaveDialog } = useLeaveDialog();

  return (
    <IconButton aria-label={locales.LEAVE} onClick={openLeaveDialog}>
      <LogOut size={18} aria-hidden="true" />
    </IconButton>
  );
}
