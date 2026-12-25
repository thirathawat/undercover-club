import { describe, expect, it, vi } from 'vitest';

import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('getViewer()', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_PLAYER = buildPlayer({ id: 'a' });

  const findPlayerSpy = vi.fn();
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));

  const { default: getViewer } = await import('.');

  it('should return the seat of the viewer', () => {
    findPlayerSpy.mockReturnValueOnce(MOCK_PLAYER);

    expect(getViewer(MOCK_ROOM)).toBe(MOCK_PLAYER);
    expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
      players: MOCK_ROOM.players,
      id: 'a',
    });
  });

  it('should throw without a seat', () => {
    findPlayerSpy.mockReturnValueOnce(undefined);

    expect(() => getViewer(MOCK_ROOM)).toThrow(
      'decoded rooms always include their viewer',
    );
  });
});
