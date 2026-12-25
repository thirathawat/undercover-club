import { RequestType } from 'modules/connection/constants';
import { useGameConnectionContext } from 'modules/connection/contexts/GameConnectionContext';
import type { UseLeaveRoomReturn } from './types';

/**
 * Gives up the player's seat.
 *
 * @returns `leaveRoom()`, new on every render
 *
 * @example
 * ```tsx
 * const { leaveRoom } = useLeaveRoom()
 * ```
 */
export default function useLeaveRoom(): UseLeaveRoomReturn {
  const { send } = useGameConnectionContext();

  /** Asks the server to give up the seat. */
  const leaveRoom = () => send({ type: RequestType.Leave });

  return { leaveRoom };
}
