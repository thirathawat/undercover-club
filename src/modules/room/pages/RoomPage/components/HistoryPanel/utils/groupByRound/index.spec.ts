import { describe, expect, it } from 'vitest';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import groupByRound from '.';

describe('groupByRound()', () => {
  const MOCK_HISTORY = [
    buildHistoryEntry({ id: 1 }),
    buildHistoryEntry({ id: 2, playerId: 'b', name: 'ชื่อ-b' }),
    buildHistoryEntry({ id: 3, round: 2 }),
    buildHistoryEntry({ id: 4, game: 2, playerId: 'b', name: 'ชื่อ-b' }),
  ];
  const [first, second, third, fourth] = MOCK_HISTORY;

  it('should make one group per round, in order', () => {
    expect(groupByRound(MOCK_HISTORY)).toEqual([
      { key: '1/1', game: 1, round: 1, entries: [first, second] },
      { key: '1/2', game: 1, round: 2, entries: [third] },
      { key: '2/1', game: 2, round: 1, entries: [fourth] },
    ]);
  });

  it('should return no group without clues', () => {
    expect(groupByRound([])).toEqual([]);
  });
});
