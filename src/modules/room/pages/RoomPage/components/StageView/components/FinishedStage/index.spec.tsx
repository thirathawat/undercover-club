import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Phase, Role, Winner } from 'modules/connection/constants';
import type { StageOf, VoteResult } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { HostActionProps } from 'modules/room/pages/RoomPage/components/StageView/components/HostAction/types';
import buildRoom from 'testUtils/buildRoom';
import type { LastVoteProps } from './components/LastVote/types';

describe('<FinishedStage />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_VOTE: VoteResult = {
    counts: { b: 2 },
    eliminated: { playerId: 'b', role: Role.WhiteGuy },
    guess: { text: 'ชา', correct: true },
  };
  const MOCK_STAGE: StageOf<Phase.Finished> = {
    phase: Phase.Finished,
    winner: Winner.Civilian,
    words: { civilian: 'ชา', undercover: 'กาแฟ' },
    lastVote: null,
  };

  const sendCommandSpy = vi.fn();
  const HostActionSpy = vi.fn<(props: HostActionProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/HostAction',
    () => ({ default: HostActionSpy }),
  );
  const LastVoteSpy = vi.fn<(props: LastVoteProps) => null>(() => null);
  vi.doMock('./components/LastVote', () => ({ default: LastVoteSpy }));

  const { default: FinishedStage } = await import('.');

  const renderStage = (stage: StageOf<Phase.Finished> = MOCK_STAGE) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <FinishedStage stage={stage} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should reveal both words', () => {
        renderStage();

        expect(
          screen.getByText('คำของพลเมือง').nextElementSibling?.textContent,
        ).toBe('ชา');
        expect(
          screen.getByText('คำของ Undercover').nextElementSibling?.textContent,
        ).toBe('กาแฟ');
        expect(LastVoteSpy).not.toHaveBeenCalled();
      });

      it('should offer another game', () => {
        renderStage();

        expect(HostActionSpy).toHaveBeenCalledExactlyOnceWith(
          {
            label: 'เล่นอีกเกม',
            waitingText: 'รอเจ้าของห้องเปิดเกมใหม่',
            onClick: expect.any(Function),
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should open another game', () => {
        renderStage();

        act(() => HostActionSpy.mock.lastCall?.[0].onClick());

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'playAgain',
        });
      });
    });
  });

  describe.each`
    winner                 | title                | description
    ${Winner.Civilian}     | ${'พลเมืองชนะ!'}      | ${'จับสายลับได้ครบแล้ว มาดูคำลับกัน'}
    ${Winner.Undercover}   | ${'Undercover ชนะ!'} | ${'สายลับอยู่รอดจนพลเมืองจับไม่ทัน'}
    ${Winner.WhiteGuy}     | ${'White Guy ชนะ!'}  | ${'White Guy อยู่รอดจนมีจำนวนไม่น้อยกว่าพลเมือง'}
    ${Winner.Infiltrators} | ${'ทีมแฝงตัวชนะ'}      | ${'Undercover และ White Guy ที่เหลือมีจำนวนไม่น้อยกว่าพลเมือง'}
  `('winner = $winner', ({ winner, title, description }) => {
    describe('display', () => {
      it('should name the winner', () => {
        renderStage({ ...MOCK_STAGE, winner });

        expect(
          screen.getByRole('heading', { name: title }).getAttribute('tabindex'),
        ).toBe('-1');
        expect(screen.getByText(description)).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('game ended with a vote', () => {
    describe('display', () => {
      it('should sum up the vote', () => {
        renderStage({ ...MOCK_STAGE, lastVote: MOCK_VOTE });

        expect(LastVoteSpy).toHaveBeenCalledExactlyOnceWith(
          { players: MOCK_ROOM.players, result: MOCK_VOTE },
          undefined,
        );
      });
    });
  });

  describe('White Guy guessed the word', () => {
    describe('display', () => {
      it('should credit the guess', () => {
        renderStage({
          ...MOCK_STAGE,
          winner: Winner.WhiteGuy,
          lastVote: MOCK_VOTE,
        });

        expect(
          screen.getByText('ทายคำลับของพลเมืองได้ถูกต้องและชนะเกมนี้คนเดียว'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });
});
