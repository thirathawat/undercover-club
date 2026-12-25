import type { Room } from 'modules/connection/types';
import * as locales from 'modules/room/locales/room';

/**
 * Says which game and round the room is in.
 *
 * @param room - The room; both numbers are 0 before the first game
 * @returns The subtitle of the room
 *
 * @example
 * ```ts
 * describeGame(room) // 'เกม 1 · รอบ 2'
 * ```
 */
export default function describeGame({ game, round }: Room): string {
  if (!game) {
    return locales.INVITATION;
  }
  return round ? locales.GAME_ROUND({ game, round }) : locales.GAME(game);
}
