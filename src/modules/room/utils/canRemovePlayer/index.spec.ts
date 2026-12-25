import { describe, expect, it, vi } from 'vitest';

import { Phase, Role } from 'modules/connection/constants';
import type { Stage } from 'modules/connection/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('canRemovePlayer()', async () => {
  const MOCK_CLUE_STAGE: Stage = { phase: Phase.Clue, speakerId: 'a' };
  const MOCK_GUESS_STAGE: Stage = {
    phase: Phase.Guess,
    result: {
      counts: { b: 2 },
      eliminated: { playerId: 'b', role: Role.WhiteGuy },
      guess: null,
    },
  };

  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));

  const { default: canRemovePlayer } = await import('.');

  it('should let the host remove anyone else in the lobby', () => {
    const room = buildRoom();

    expect(canRemovePlayer({ room, player: buildPlayer({ id: 'b' }) })).toBe(
      true,
    );
    expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(room);
  });

  it('should not let the host remove themselves', () => {
    expect(
      canRemovePlayer({ room: buildRoom(), player: buildPlayer({ id: 'a' }) }),
    ).toBe(false);
  });

  it('should not let a guest remove anyone', () => {
    isViewerHostSpy.mockReturnValueOnce(false);

    expect(
      canRemovePlayer({ room: buildRoom(), player: buildPlayer({ id: 'b' }) }),
    ).toBe(false);
  });

  it.each`
    case                                  | stage               | connected | alive    | expected
    ${'a connected player'}               | ${MOCK_CLUE_STAGE}  | ${true}   | ${true}  | ${false}
    ${'a disconnected player'}            | ${MOCK_CLUE_STAGE}  | ${false}  | ${true}  | ${true}
    ${'a disconnected eliminated player'} | ${MOCK_CLUE_STAGE}  | ${false}  | ${false} | ${false}
    ${'a disconnected guesser'}           | ${MOCK_GUESS_STAGE} | ${false}  | ${false} | ${true}
    ${'a connected guesser'}              | ${MOCK_GUESS_STAGE} | ${true}   | ${false} | ${false}
  `(
    'should be $expected during a game for $case',
    ({ stage, connected, alive, expected }) => {
      const player = buildPlayer({ id: 'b', connected, alive });

      expect(canRemovePlayer({ room: buildRoom({ stage }), player })).toBe(
        expected,
      );
    },
  );
});
