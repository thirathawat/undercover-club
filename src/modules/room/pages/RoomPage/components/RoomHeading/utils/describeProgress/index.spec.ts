import { describe, expect, it, vi } from 'vitest';
import { Phase } from 'modules/connection/constants';
import type { Stage } from 'modules/connection/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('describeProgress()', async () => {
  const MOCK_CLUE: Stage = { phase: Phase.Clue, speakerId: 'b' };
  const MOCK_ROOM = buildRoom({ stage: MOCK_CLUE });

  const findPlayerSpy = vi.fn();
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));

  const { default: describeProgress } = await import('.');

  it.each<[string, Stage]>([
    ['รอเพื่อน', { phase: Phase.Lobby }],
    [
      'โหวต 2 คนโหวตแล้ว',
      {
        phase: Phase.Vote,
        candidates: ['a', 'b'],
        runoff: false,
        cast: 2,
        selfVoted: true,
      },
    ],
  ])('should say "%s"', (text, stage) => {
    expect(describeProgress(buildRoom({ stage }))).toBe(text);
    expect(findPlayerSpy).not.toHaveBeenCalled();
  });

  it('should name the speaker', () => {
    findPlayerSpy.mockReturnValueOnce(buildPlayer({ id: 'b' }));

    expect(describeProgress(MOCK_ROOM)).toBe('ให้คำใบ้ ตาของ ชื่อ-b');
    expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
      players: MOCK_ROOM.players,
      id: 'b',
    });
  });

  it('should leave out a speaker who is not found', () => {
    expect(describeProgress(MOCK_ROOM)).toBe('ให้คำใบ้');
    expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
      players: MOCK_ROOM.players,
      id: 'b',
    });
  });
});
