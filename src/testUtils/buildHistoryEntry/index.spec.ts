import { describe, expect, it } from 'vitest';
import buildHistoryEntry from '.';

describe('buildHistoryEntry()', () => {
  it('should return a clue of player a in the first round of the first game', () => {
    expect(buildHistoryEntry({ id: 2 })).toEqual({
      id: 2,
      game: 1,
      round: 1,
      playerId: 'a',
      name: 'ชื่อ-a',
      avatar: 0,
      text: 'คำใบ้-2',
      skipped: false,
    });
  });

  it('should let the given fields win over the defaults', () => {
    expect(
      buildHistoryEntry({ id: 3, round: 2, text: '', skipped: true }),
    ).toEqual({
      id: 3,
      game: 1,
      round: 2,
      playerId: 'a',
      name: 'ชื่อ-a',
      avatar: 0,
      text: '',
      skipped: true,
    });
  });
});
