import type { Settings } from 'modules/connection/types';

/**
 * Counts the players a game needs, so that civilians outnumber everyone else
 * when it starts.
 *
 * @param settings - The roles in the game
 * @returns The smallest number of players
 *
 * @example
 * ```ts
 * getMinimumPlayers({ category: Category.Mix, undercovers: 1, whiteGuys: 1 })
 * // 5
 * ```
 */
export default function getMinimumPlayers({
  undercovers,
  whiteGuys,
}: Settings): number {
  const others = undercovers + whiteGuys;
  return others + others + 1;
}
