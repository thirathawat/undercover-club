import Button from 'common/components/Button';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import isViewerHost from 'modules/room/utils/isViewerHost';
import type { HostActionProps } from './types';

/**
 * Button that moves the game on, or a note that the host will.
 * Props: {@link HostActionProps}.
 *
 * @example States
 * ```tsx
 * <HostAction
 *   label="Start"
 *   waitingText="Waiting for the host"
 *   onClick={handleStart}
 *   isBlocked
 * />
 * ```
 */
export default function HostAction({
  label,
  waitingText,
  isBlocked = false,
  onClick,
}: HostActionProps) {
  const { room, isDisabled } = useRoomContext();
  if (!isViewerHost(room)) {
    return <span className={panel.waiting}>{waitingText}</span>;
  }
  return (
    <Button
      className={panel.action}
      disabled={isDisabled || isBlocked}
      onClick={onClick}
    >
      {label}
    </Button>
  );
}
