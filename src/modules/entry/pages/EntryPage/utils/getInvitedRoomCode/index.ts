import { ConnectionQueryStringKey } from 'modules/connection/keys';

/**
 * Reads the room code of the invitation link that was opened.
 *
 * @returns The code in capitals, or `undefined` without an invitation
 *
 * @example
 * ```ts
 * getInvitedRoomCode() // 'ABC234'
 * ```
 */
export default function getInvitedRoomCode(): string | undefined {
  const parameters = new URLSearchParams(window.location.search);
  return parameters.get(ConnectionQueryStringKey.Room)?.toUpperCase();
}
