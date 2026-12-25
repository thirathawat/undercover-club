import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Role } from 'modules/connection/constants';
import type { VoteResult } from 'modules/connection/types';
import type { GuessOutcomeProps } from 'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome/types';
import type { VoteTallyProps } from 'modules/room/pages/RoomPage/components/StageView/components/VoteTally/types';
import buildPlayer from 'testUtils/buildPlayer';

describe('<LastVote />', async () => {
  const MOCK_PLAYERS = [buildPlayer({ id: 'b' })];
  const MOCK_RESULT: VoteResult = {
    counts: { b: 2 },
    eliminated: { playerId: 'b', role: Role.WhiteGuy },
    guess: null,
  };

  const findPlayerSpy = vi.fn().mockReturnValue(MOCK_PLAYERS[0]);
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  const GuessOutcomeSpy = vi.fn<(props: GuessOutcomeProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome',
    () => ({ default: GuessOutcomeSpy }),
  );
  const VoteTallySpy = vi.fn<(props: VoteTallyProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/VoteTally',
    () => ({ default: VoteTallySpy }),
  );

  const { default: LastVote } = await import('.');

  const defaultProps = { players: MOCK_PLAYERS, result: MOCK_RESULT };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name who was voted out and show the votes', () => {
        render(<LastVote {...defaultProps} />);

        expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
          players: MOCK_PLAYERS,
          id: 'b',
        });
        expect(screen.getByText('โหวตสุดท้าย: ชื่อ-b ถูกโหวตออก')).toBeInstanceOf(
          HTMLElement,
        );
        expect(VoteTallySpy).toHaveBeenCalledExactlyOnceWith(
          { players: MOCK_PLAYERS, counts: { b: 2 } },
          undefined,
        );
        expect(GuessOutcomeSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('player has left since', () => {
    describe('display', () => {
      it('should show the votes only', () => {
        findPlayerSpy.mockReturnValueOnce(undefined);

        const { container } = render(<LastVote {...defaultProps} />);

        expect(container.textContent).toBe('');
        expect(VoteTallySpy).toHaveBeenCalledExactlyOnceWith(
          { players: MOCK_PLAYERS, counts: { b: 2 } },
          undefined,
        );
      });
    });
  });

  describe('White Guy has guessed', () => {
    describe('display', () => {
      it('should show the guess', () => {
        const guess = { text: 'ชา', correct: true };

        render(
          <LastVote {...defaultProps} result={{ ...MOCK_RESULT, guess }} />,
        );

        expect(GuessOutcomeSpy).toHaveBeenCalledExactlyOnceWith(
          { label: 'คำตอบสุดท้าย:', guess },
          undefined,
        );
      });
    });
  });
});
