import { FEWEST_FINALISTS } from './constants';
import type { HasRunoffParams } from './types';

/**
 * Checks whether a tie still leads to a runoff.
 *
 * Tied players can leave before the host goes on.
 *
 * @returns True when enough of the tied players are still playing
 *
 * @example
 * ```ts
 * hasRunoff({ players, counts: { p1: 2, p2: 2 } }) // true
 * ```
 */
export default function hasRunoff({
  players,
  counts,
}: HasRunoffParams): boolean {
  const mostVotes = Math.max(...Object.values(counts));
  const finalists = players.filter(
    ({ id, alive }): boolean => alive && counts[id] === mostVotes,
  );
  return finalists.length >= FEWEST_FINALISTS;
}
