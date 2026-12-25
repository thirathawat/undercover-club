import type { Player } from 'modules/connection/types';
import type { BuildPlayerParams } from './types';

/**
 * Builds a connected, living player for specs.
 *
 * @param player - The ID, and anything that should differ from the default
 * @returns A new player named after the ID
 *
 * @example
 * ```ts
 * buildPlayer({ id: 'b', connected: false })
 * ```
 */
export default function buildPlayer(player: BuildPlayerParams): Player {
  return {
    name: `ชื่อ-${player.id}`,
    avatar: 0,
    connected: true,
    alive: true,
    ready: false,
    ...player,
  };
}
