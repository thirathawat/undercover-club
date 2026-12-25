import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { Phase } from 'modules/connection/constants';
import type { StageOf } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';
import type { CandidateOptionProps } from './components/CandidateOption/types';

describe('<Ballot />', async () => {
  const MOCK_ROOM = buildRoom({
    players: ['a', 'b', 'c', 'd'].map((id) => buildPlayer({ id })),
  });
  const [, MOCK_B, MOCK_C] = MOCK_ROOM.players;
  const MOCK_STAGE: StageOf<Phase.Vote> = {
    phase: Phase.Vote,
    candidates: ['a', 'b', 'c'],
    runoff: false,
    cast: 0,
    selfVoted: false,
  };
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const sendCommandSpy = vi.fn();
  const findPlayerSpy = vi.fn();
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  const CandidateOptionSpy = vi.fn<(props: CandidateOptionProps) => null>(
    () => null,
  );
  vi.doMock('./components/CandidateOption', () => ({
    default: CandidateOptionSpy,
  }));

  const { default: Ballot } = await import('.');

  const buildTree = (value: Partial<RoomContextValue> = {}) => (
    <RoomContext
      value={{
        room: MOCK_ROOM,
        isDisabled: false,
        sendCommand: sendCommandSpy,
        ...value,
      }}
    >
      <Ballot stage={MOCK_STAGE} />
    </RoomContext>
  );
  const chooseB = () => {
    findPlayerSpy.mockReturnValueOnce(MOCK_B);
    act(() => CandidateOptionSpy.mock.lastCall?.[0].onChoose('b'));
  };
  const confirm = () =>
    act(() => ButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer every candidate but the viewer', () => {
        render(buildTree());

        const shared = {
          isChosen: false,
          isDisabled: false,
          onChoose: expect.any(Function),
        };
        expect(
          screen.getByRole('group', { name: 'เลือกผู้เล่นที่สงสัย' }),
        ).toBeInstanceOf(HTMLElement);
        expect(CandidateOptionSpy).toHaveBeenCalledTimes(2);
        expect(CandidateOptionSpy).toHaveBeenNthCalledWith(
          1,
          { ...shared, player: MOCK_B },
          undefined,
        );
        expect(CandidateOptionSpy).toHaveBeenNthCalledWith(
          2,
          { ...shared, player: MOCK_C },
          undefined,
        );
      });

      it('should not be ready to confirm', () => {
        render(buildTree());

        expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
          players: [MOCK_B, MOCK_C],
          id: '',
        });
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: `${panel.action} ${panel.spaced}`,
            disabled: true,
            onClick: expect.any(Function),
            children: 'ยืนยันโหวต',
          },
          undefined,
        );
        expect(
          screen.getByText('ยืนยันแล้วแก้ไม่ได้ · คะแนนเปิดพร้อมกัน'),
        ).toBeInstanceOf(HTMLElement);
      });
    });

    describe('event', () => {
      it('should not send a vote without a choice', () => {
        render(buildTree());

        confirm();

        expect(sendCommandSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('player is chosen', () => {
    describe('display', () => {
      it('should mark the choice and name it on the button', () => {
        render(buildTree());

        chooseB();

        expect(findPlayerSpy).toHaveBeenCalledTimes(2);
        expect(findPlayerSpy).toHaveBeenNthCalledWith(2, {
          players: [MOCK_B, MOCK_C],
          id: 'b',
        });
        expect(
          CandidateOptionSpy.mock.calls
            .slice(-2)
            .map(([{ isChosen }]) => isChosen),
        ).toEqual([true, false]);
        expect(ButtonSpy.mock.lastCall?.[0].children).toBe('ยืนยันโหวต ชื่อ-b');
        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(false);
      });
    });

    describe('event', () => {
      it('should cast the vote when confirmed', () => {
        render(buildTree());
        chooseB();

        confirm();

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'castVote',
          targetId: 'b',
        });
      });
    });
  });

  describe('chosen player leaves', () => {
    describe('display', () => {
      it('should drop the choice', () => {
        const { rerender } = render(buildTree());
        chooseB();
        const players = MOCK_ROOM.players.filter(({ id }) => id !== 'b');

        rerender(buildTree({ room: { ...MOCK_ROOM, players } }));

        expect(findPlayerSpy).toHaveBeenCalledTimes(3);
        expect(findPlayerSpy).toHaveBeenNthCalledWith(3, {
          players: [MOCK_C],
          id: 'b',
        });
        expect(ButtonSpy.mock.lastCall?.[0].children).toBe('ยืนยันโหวต');
        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should lock the options and confirming', () => {
        const { rerender } = render(buildTree());
        chooseB();
        findPlayerSpy.mockReturnValueOnce(MOCK_B);

        rerender(buildTree({ isDisabled: true }));

        expect(
          CandidateOptionSpy.mock.calls
            .slice(-2)
            .map(([{ isDisabled }]) => isDisabled),
        ).toEqual([true, true]);
        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });
});
