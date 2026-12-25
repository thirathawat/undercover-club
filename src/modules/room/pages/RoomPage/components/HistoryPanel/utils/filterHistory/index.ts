import type { FilterHistoryParams, FilterHistoryReturn } from './types';

/**
 * Keeps the clues that match every chosen filter.
 *
 * @returns The matching clues in their original order
 *
 * @example
 * ```ts
 * filterHistory({ history, filter: { game: '1', round: '', playerId: '' } })
 * ```
 */
export default function filterHistory({
  history,
  filter,
}: FilterHistoryParams): FilterHistoryReturn {
  return history.filter(
    ({ game, round, playerId }): boolean =>
      (!filter.game || filter.game === String(game)) &&
      (!filter.round || filter.round === String(round)) &&
      (!filter.playerId || filter.playerId === playerId),
  );
}
