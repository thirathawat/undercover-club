import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Phase, Winner } from 'modules/connection/constants';
import type { Stage } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildRoom from 'testUtils/buildRoom';

describe('<StageView />', async () => {
  const MOCK_RESULT = { counts: {}, eliminated: null, guess: null };
  const MOCK_CLUE: Stage = { phase: Phase.Clue, speakerId: 'a' };
  const MOCK_VOTE: Stage = {
    phase: Phase.Vote,
    candidates: [],
    runoff: false,
    cast: 0,
    selfVoted: false,
  };
  const MOCK_RESULT_STAGE: Stage = {
    phase: Phase.Result,
    result: MOCK_RESULT,
  };
  const MOCK_GUESS: Stage = { phase: Phase.Guess, result: MOCK_RESULT };
  const MOCK_FINISHED: Stage = {
    phase: Phase.Finished,
    winner: Winner.Civilian,
    words: { civilian: 'ชา', undercover: 'กาแฟ' },
    lastVote: null,
  };

  const sendCommandSpy = vi.fn();
  const ClueStageSpy = vi.fn(() => null);
  vi.doMock('./components/ClueStage', () => ({ default: ClueStageSpy }));
  const FinishedStageSpy = vi.fn(() => null);
  vi.doMock('./components/FinishedStage', () => ({
    default: FinishedStageSpy,
  }));
  const GuessStageSpy = vi.fn(() => null);
  vi.doMock('./components/GuessStage', () => ({ default: GuessStageSpy }));
  const LobbyStageSpy = vi.fn(() => null);
  vi.doMock('./components/LobbyStage', () => ({ default: LobbyStageSpy }));
  const ResultStageSpy = vi.fn(() => null);
  vi.doMock('./components/ResultStage', () => ({ default: ResultStageSpy }));
  const RevealStageSpy = vi.fn(() => null);
  vi.doMock('./components/RevealStage', () => ({ default: RevealStageSpy }));
  const VoteStageSpy = vi.fn(() => null);
  vi.doMock('./components/VoteStage', () => ({ default: VoteStageSpy }));

  const { default: StageView } = await import('.');

  const renderStage = (stage: Stage) =>
    render(
      <RoomContext
        value={{
          room: buildRoom({ stage }),
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <StageView />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the lobby', () => {
        renderStage({ phase: Phase.Lobby });

        expect(LobbyStageSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });

  describe.each<{ stage: Stage; StageSpy: () => null; props: object }>([
    { stage: { phase: Phase.Reveal }, StageSpy: RevealStageSpy, props: {} },
    {
      stage: MOCK_CLUE,
      StageSpy: ClueStageSpy,
      props: { stage: MOCK_CLUE },
    },
    {
      stage: MOCK_VOTE,
      StageSpy: VoteStageSpy,
      props: { stage: MOCK_VOTE },
    },
    {
      stage: MOCK_RESULT_STAGE,
      StageSpy: ResultStageSpy,
      props: { stage: MOCK_RESULT_STAGE },
    },
    {
      stage: MOCK_GUESS,
      StageSpy: GuessStageSpy,
      props: { stage: MOCK_GUESS },
    },
    {
      stage: MOCK_FINISHED,
      StageSpy: FinishedStageSpy,
      props: { stage: MOCK_FINISHED },
    },
  ])('phase = $stage.phase', ({ stage, StageSpy, props }) => {
    describe('display', () => {
      it('should show the view of the phase', () => {
        renderStage(stage);

        expect(StageSpy).toHaveBeenCalledExactlyOnceWith(props, undefined);
        expect(LobbyStageSpy).not.toHaveBeenCalled();
      });
    });
  });
});
