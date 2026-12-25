import { describe, expect, it } from 'vitest';
import type { Player } from 'modules/connection/types';
import buildPlayer from 'testUtils/buildPlayer';
import hasRunoff from '.';

describe('hasRunoff()', () => {
  const MOCK_A = buildPlayer({ id: 'a' });
  const MOCK_B = buildPlayer({ id: 'b' });
  const MOCK_C = buildPlayer({ id: 'c' });
  const MOCK_LEFT = buildPlayer({ id: 'b', alive: false });

  it.each<[string, boolean, Player[], Record<string, number>]>([
    ['two tied players', true, [MOCK_A, MOCK_B, MOCK_C], { a: 2, b: 2 }],
    ['one tied player who left', false, [MOCK_A, MOCK_LEFT], { a: 2, b: 2 }],
    [
      'two of three tied players left in the game',
      true,
      [MOCK_A, MOCK_LEFT, MOCK_C],
      { a: 1, b: 1, c: 1 },
    ],
    [
      'a player with fewer votes than the tied ones',
      false,
      [MOCK_A, MOCK_LEFT, MOCK_C],
      { a: 2, b: 2, c: 1 },
    ],
  ])('should handle %s', (_case, expected, players, counts) => {
    expect(hasRunoff({ players, counts })).toBe(expected);
  });
});
