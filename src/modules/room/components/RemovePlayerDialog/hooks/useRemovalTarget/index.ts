import { useEffect } from 'react';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import useRemovePlayerDialog from 'modules/room/hooks/useRemovePlayerDialog';
import canRemovePlayer from 'modules/room/utils/canRemovePlayer';
import findPlayer from 'modules/room/utils/findPlayer';
import type { UseRemovalTargetParams, UseRemovalTargetReturn } from './types';

/**
 * Follows the player to remove and closes the dialog once they cannot be
 * removed any more, for example because they left or came back.
 *
 * @returns The player while the removal is possible
 *
 * @example
 * ```tsx
 * const { player } = useRemovalTarget({
 *   playerId: 'p2',
 *   onTargetGone: handleTargetGone,
 * })
 * ```
 */
export default function useRemovalTarget({
  playerId,
  onTargetGone,
}: UseRemovalTargetParams): UseRemovalTargetReturn {
  const { room } = useRoomContext();
  const { closeRemovePlayerDialog } = useRemovePlayerDialog();
  const found = findPlayer({ players: room.players, id: playerId });
  const player =
    found && canRemovePlayer({ room, player: found }) ? found : undefined;
  const isGone = !player;

  useEffect(() => {
    if (isGone) {
      closeRemovePlayerDialog();
      onTargetGone();
    }
  }, [isGone, closeRemovePlayerDialog, onTargetGone]);

  return { player };
}
