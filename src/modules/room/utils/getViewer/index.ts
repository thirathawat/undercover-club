import type { Room } from 'modules/connection/types';
import findPlayer from 'modules/room/utils/findPlayer';
import type { GetViewerReturn } from './types';

/**
 * Finds the player who is looking at the room.
 *
 * @param room - A decoded room
 * @returns The viewer's own seat
 * @throws When the viewer has no seat, which decoding already rules out
 *
 * @example
 * ```ts
 * getViewer(room).alive // true
 * ```
 */
export default function getViewer({ players, self }: Room): GetViewerReturn {
  const viewer = findPlayer({ players, id: self.id });
  if (!viewer) {
    throw new Error('decoded rooms always include their viewer');
  }
  return viewer;
}
