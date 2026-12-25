import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Phase, Role } from 'modules/connection/constants';
import type { StageOf } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { GuessOutcomeProps } from 'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome/types';
import type { HostActionProps } from 'modules/room/pages/RoomPage/components/StageView/components/HostAction/types';
import type { VoteTallyProps } from 'modules/room/pages/RoomPage/components/StageView/components/VoteTally/types';
import buildRoom from 'testUtils/buildRoom';
import type { EliminationResultProps } from './components/EliminationResult/types';
import type { TieResultProps } from './components/TieResult/types';

describe('<ResultStage />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_ELIMINATED = { playerId: 'b', role: Role.WhiteGuy };
  const MOCK_STAGE: StageOf<Phase.Result> = {
    phase: Phase.Result,
    result: { counts: { b: 2 }, eliminated: MOCK_ELIMINATED, guess: null },
  };

  const sendCommandSpy = vi.fn();
  const GuessOutcomeSpy = vi.fn<(props: GuessOutcomeProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome',
    () => ({ default: GuessOutcomeSpy }),
  );
  const HostActionSpy = vi.fn<(props: HostActionProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/HostAction',
    () => ({ default: HostActionSpy }),
  );
  const VoteTallySpy = vi.fn<(props: VoteTallyProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/VoteTally',
    () => ({ default: VoteTallySpy }),
  );
  const EliminationResultSpy = vi.fn<(props: EliminationResultProps) => null>(
    () => null,
  );
  vi.doMock('./components/EliminationResult', () => ({
    default: EliminationResultSpy,
  }));
  const hasRunoffSpy = vi.fn().mockReturnValue(true);
  vi.doMock('./utils/hasRunoff', () => ({ default: hasRunoffSpy }));
  const TieResultSpy = vi.fn<(props: TieResultProps) => null>(() => null);
  vi.doMock('./components/TieResult', () => ({ default: TieResultSpy }));

  const { default: ResultStage } = await import('.');

  const renderStage = (stage: StageOf<Phase.Result> = MOCK_STAGE) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <ResultStage stage={stage} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show who is out, the votes and the next step', () => {
        renderStage();

        const { players } = MOCK_ROOM;
        expect(EliminationResultSpy).toHaveBeenCalledExactlyOnceWith(
          { players, eliminated: MOCK_ELIMINATED },
          undefined,
        );
        expect(VoteTallySpy).toHaveBeenCalledExactlyOnceWith(
          { players, counts: { b: 2 } },
          undefined,
        );
        expect(HostActionSpy).toHaveBeenCalledExactlyOnceWith(
          {
            label: 'เริ่มรอบถัดไป',
            waitingText: 'รอเจ้าของห้องเริ่มช่วงถัดไป',
            onClick: expect.any(Function),
          },
          undefined,
        );
        expect(TieResultSpy).not.toHaveBeenCalled();
        expect(GuessOutcomeSpy).not.toHaveBeenCalled();
      });
    });

    describe('event', () => {
      it('should continue the game', () => {
        renderStage();

        act(() => HostActionSpy.mock.lastCall?.[0].onClick());

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'continue',
        });
      });
    });
  });

  describe('vote is tied', () => {
    describe('display', () => {
      it('should lead to a runoff', () => {
        const result = { ...MOCK_STAGE.result, eliminated: null };

        renderStage({ ...MOCK_STAGE, result });

        expect(hasRunoffSpy).toHaveBeenCalledExactlyOnceWith({
          players: MOCK_ROOM.players,
          counts: { b: 2 },
        });
        expect(TieResultSpy).toHaveBeenCalledExactlyOnceWith(
          { isRunoffNext: true },
          undefined,
        );
        expect(EliminationResultSpy).not.toHaveBeenCalled();
        expect(HostActionSpy.mock.lastCall?.[0].label).toBe('เริ่มโหวตตัดสิน');
      });
    });
  });

  describe('vote is tied but too few of the tied players remain', () => {
    describe('display', () => {
      it('should lead to the next round', () => {
        hasRunoffSpy.mockReturnValueOnce(false);
        const result = { ...MOCK_STAGE.result, eliminated: null };

        renderStage({ ...MOCK_STAGE, result });

        expect(TieResultSpy).toHaveBeenCalledExactlyOnceWith(
          { isRunoffNext: false },
          undefined,
        );
        expect(HostActionSpy.mock.lastCall?.[0].label).toBe('เริ่มรอบถัดไป');
      });
    });
  });

  describe('White Guy has guessed', () => {
    describe('display', () => {
      it('should show the guess', () => {
        const guess = { text: 'ชา', correct: true };

        renderStage({
          ...MOCK_STAGE,
          result: { ...MOCK_STAGE.result, guess },
        });

        expect(GuessOutcomeSpy).toHaveBeenCalledExactlyOnceWith(
          { label: 'ทายว่า', guess },
          undefined,
        );
      });
    });
  });
});
