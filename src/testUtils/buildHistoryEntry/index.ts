import type { HistoryEntry } from 'modules/connection/types';
import type { BuildHistoryEntryParams } from './types';

/**
 * Builds a clue for specs: player "a" in the first round of the first game.
 *
 * @param entry - The ID, and anything that should differ from the default
 * @returns A new history entry
 *
 * @example
 * ```ts
 * buildHistoryEntry({ id: 2, round: 2 })
 * ```
 */
export default function buildHistoryEntry(
  entry: BuildHistoryEntryParams,
): HistoryEntry {
  return {
    game: 1,
    round: 1,
    playerId: 'a',
    name: 'ชื่อ-a',
    avatar: 0,
    text: `คำใบ้-${entry.id}`,
    skipped: false,
    ...entry,
  };
}
