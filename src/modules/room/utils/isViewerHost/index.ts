import type { Room } from 'modules/connection/types';

/**
 * Checks whether the player looking at the room is its host.
 *
 * @param room - The room as this player sees it
 * @returns True for the host
 *
 * @example
 * ```ts
 * isViewerHost(room) // true
 * ```
 */
export default function isViewerHost({ hostId, self }: Room): boolean {
  return hostId === self.id;
}
