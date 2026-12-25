import { Phase } from 'modules/connection/constants';
import isViewerHost from 'modules/room/utils/isViewerHost';
import type { CanRemovePlayerParams } from './types';

/**
 * Checks whether the viewer may remove a player.
 *
 * @remarks
 * Offers less than the server accepts: in a running game, only disconnected
 * players the game still waits for.
 *
 * @returns True when removing the player makes sense, which the server accepts
 *
 * @example
 * ```ts
 * canRemovePlayer({ room, player }) // true for a host in the lobby
 * ```
 */
export default function canRemovePlayer({
  room,
  player,
}: CanRemovePlayerParams): boolean {
  const { stage, self } = room;
  if (!isViewerHost(room) || player.id === self.id) {
    return false;
  }
  if (stage.phase === Phase.Lobby) {
    return true;
  }
  const isGuesser =
    stage.phase === Phase.Guess &&
    stage.result.eliminated?.playerId === player.id;
  return !player.connected && (player.alive || isGuesser);
}
