import { describe, expect, it, vi } from 'vitest';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';

describe('getFilterOptions()', async () => {
  const MOCK_HISTORY = [
    buildHistoryEntry({ id: 1, round: 10 }),
    buildHistoryEntry({ id: 2, round: 2 }),
    buildHistoryEntry({ id: 3, game: 2, playerId: 'b', name: 'ชื่อ-b' }),
    buildHistoryEntry({
      id: 4,
      game: 2,
      round: 2,
      playerId: 'b',
      name: 'ชื่อ-b',
    }),
  ];

  const filterHistorySpy = vi.fn().mockReturnValue(MOCK_HISTORY);
  vi.doMock(
    'modules/room/pages/RoomPage/components/HistoryPanel/utils/filterHistory',
    () => ({ default: filterHistorySpy }),
  );

  const { default: getFilterOptions } = await import('.');

  it('should list each game, round and player once', () => {
    const options = getFilterOptions({ history: MOCK_HISTORY, game: '' });

    expect([...options.games]).toEqual([
      ['1', 'เกม 1'],
      ['2', 'เกม 2'],
    ]);
    expect([...options.rounds]).toEqual([
      ['1', 'รอบ 1'],
      ['2', 'รอบ 2'],
      ['10', 'รอบ 10'],
    ]);
    expect([...options.players]).toEqual([
      ['a', 'ชื่อ-a'],
      ['b', 'ชื่อ-b'],
    ]);
  });

  it('should list only the rounds of the chosen game', () => {
    filterHistorySpy.mockReturnValueOnce(MOCK_HISTORY.slice(0, 2));

    const { games, rounds } = getFilterOptions({
      history: MOCK_HISTORY,
      game: '1',
    });

    expect(filterHistorySpy).toHaveBeenCalledExactlyOnceWith({
      history: MOCK_HISTORY,
      filter: { game: '1', round: '', playerId: '' },
    });
    expect([...rounds.keys()]).toEqual(['2', '10']);
    expect(games.size).toBe(2);
  });
});
