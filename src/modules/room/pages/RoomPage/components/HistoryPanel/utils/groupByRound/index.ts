import type { HistoryEntry } from 'modules/connection/types';
import type { HistoryRoundGroup } from 'modules/room/pages/RoomPage/components/HistoryPanel/types';
import type { GroupByRoundReturn } from './types';

/**
 * Groups clues by game and round.
 *
 * @param history - Clues, oldest first
 * @returns One group per round, in the order the rounds were played
 *
 * @example
 * ```ts
 * groupByRound(history) // [{ key: '1/1', game: 1, round: 1, entries: [...] }]
 * ```
 */
export default function groupByRound(
  history: HistoryEntry[],
): GroupByRoundReturn {
  const groups = new Map<string, HistoryRoundGroup>();
  for (const entry of history) {
    const { game, round } = entry;
    const key = `${game}/${round}`;
    const group = groups.get(key) ?? { key, game, round, entries: [] };
    group.entries.push(entry);
    groups.set(key, group);
  }
  return [...groups.values()];
}
