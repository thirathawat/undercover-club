import { describe, expect, it } from 'vitest';

import buildPlayer from 'testUtils/buildPlayer';
import findPlayer from '.';

describe('findPlayer()', () => {
  const MOCK_PLAYERS = [buildPlayer({ id: 'a' }), buildPlayer({ id: 'b' })];

  it('should return the player with the ID', () => {
    expect(findPlayer({ players: MOCK_PLAYERS, id: 'b' })).toBe(
      MOCK_PLAYERS[1],
    );
  });

  it('should return undefined for an unknown ID', () => {
    expect(findPlayer({ players: MOCK_PLAYERS, id: 'z' })).toBeUndefined();
  });
});
