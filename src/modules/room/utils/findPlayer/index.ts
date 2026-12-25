import type { FindPlayerParams, FindPlayerReturn } from './types';

/**
 * Finds a player by ID.
 *
 * @returns The player, or `undefined` when they have left the room
 *
 * @example
 * ```ts
 * findPlayer({ players: room.players, id: 'p1' })
 * ```
 */
export default function findPlayer({
  players,
  id,
}: FindPlayerParams): FindPlayerReturn {
  return players.find((player): boolean => player.id === id);
}
