import { describe, expect, it } from 'vitest';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import filterHistory from '.';

describe('filterHistory()', () => {
  const MOCK_HISTORY = [
    buildHistoryEntry({ id: 1 }),
    buildHistoryEntry({ id: 2, playerId: 'b', name: 'ชื่อ-b' }),
    buildHistoryEntry({ id: 3, round: 2 }),
    buildHistoryEntry({ id: 4, game: 2, playerId: 'b', name: 'ชื่อ-b' }),
  ];

  it.each`
    game   | round  | playerId | ids
    ${''}  | ${''}  | ${''}    | ${[1, 2, 3, 4]}
    ${'1'} | ${''}  | ${''}    | ${[1, 2, 3]}
    ${''}  | ${'1'} | ${''}    | ${[1, 2, 4]}
    ${''}  | ${''}  | ${'b'}   | ${[2, 4]}
    ${'1'} | ${'1'} | ${'b'}   | ${[2]}
    ${'2'} | ${'2'} | ${''}    | ${[]}
  `(
    'should keep $ids for game "$game", round "$round", player "$playerId"',
    ({ game, round, playerId, ids }) => {
      const entries = filterHistory({
        history: MOCK_HISTORY,
        filter: { game, round, playerId },
      });

      expect(entries.map(({ id }) => id)).toEqual(ids);
    },
  );
});
