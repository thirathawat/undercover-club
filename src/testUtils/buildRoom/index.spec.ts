import { describe, expect, it, vi } from 'vitest';
import { Phase } from 'modules/connection/constants';
import type { BuildPlayerParams } from 'testUtils/buildPlayer/types';

describe('buildRoom()', async () => {
  const buildPlayerSpy = vi.fn((player: BuildPlayerParams) => ({
    ...player,
  }));
  vi.doMock('testUtils/buildPlayer', () => ({ default: buildPlayerSpy }));

  const { default: buildRoom } = await import('.');

  it('should return three players in the lobby, seen by the host', () => {
    expect(buildRoom()).toEqual({
      code: 'ABC234',
      hostId: 'a',
      stageId: 'stage-1',
      game: 1,
      round: 1,
      settings: { category: 'food', undercovers: 1, whiteGuys: 0 },
      players: [{ id: 'a' }, { id: 'b' }, { id: 'c' }],
      self: { id: 'a', secret: { kind: 'none' } },
      stage: { phase: 'lobby' },
      history: [],
    });
    expect(buildPlayerSpy).toHaveBeenCalledTimes(3);
    expect(buildPlayerSpy).toHaveBeenNthCalledWith(1, { id: 'a' });
    expect(buildPlayerSpy).toHaveBeenNthCalledWith(2, { id: 'b' });
    expect(buildPlayerSpy).toHaveBeenNthCalledWith(3, { id: 'c' });
  });

  it('should let the given fields win over the defaults', () => {
    const room = buildRoom({ hostId: 'b', stage: { phase: Phase.Reveal } });

    expect(room.hostId).toBe('b');
    expect(room.stage).toEqual({ phase: 'reveal' });
    expect(room.code).toBe('ABC234');
  });
});
