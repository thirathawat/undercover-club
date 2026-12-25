import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { Category, Phase } from 'modules/connection/constants';
import type { StageOf } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('<VoteStage />', async () => {
  const MOCK_STAGE: StageOf<Phase.Vote> = {
    phase: Phase.Vote,
    candidates: ['a', 'b', 'c'],
    runoff: false,
    cast: 1,
    selfVoted: false,
  };
  const MOCK_ROOM = buildRoom({
    round: 2,
    players: [
      buildPlayer({ id: 'a' }),
      buildPlayer({ id: 'b' }),
      buildPlayer({ id: 'c', alive: false, connected: false }),
    ],
  });
  const MOCK_AWAY_ROOM = buildRoom({
    players: [
      buildPlayer({ id: 'a' }),
      buildPlayer({ id: 'b', connected: false }),
    ],
  });
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const sendCommandSpy = vi.fn();
  const getViewerSpy = vi.fn().mockReturnValue(buildPlayer({ id: 'a' }));
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/getViewer', () => ({ default: getViewerSpy }));
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  const BallotSpy = vi.fn<(props: StageProps<Phase.Vote>) => null>(() => null);
  vi.doMock('./components/Ballot', () => ({ default: BallotSpy }));

  const { default: VoteStage } = await import('.');

  const renderStage = (
    value: Partial<RoomContextValue> = {},
    stage: StageOf<Phase.Vote> = MOCK_STAGE,
  ) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <VoteStage stage={stage} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the ballot and count living voters', () => {
        renderStage();

        expect(getViewerSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(screen.getByText('รอบ 2 · โหวต')).toBeInstanceOf(HTMLElement);
        expect(
          screen
            .getByRole('heading', { name: 'ใครได้คำไม่เหมือนพวกเรา?' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(screen.getByText('1 / 2 คนโหวตแล้ว')).toBeInstanceOf(HTMLElement);
        expect(BallotSpy).toHaveBeenCalledExactlyOnceWith(
          { stage: MOCK_STAGE },
          undefined,
        );
      });
    });
  });

  describe('disconnected player is eliminated', () => {
    describe('display', () => {
      it('should not offer to close the vote', () => {
        renderStage();

        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe.each`
    whiteGuys | text
    ${0}      | ${/แล้วเลือกคนที่คิดว่าเป็น Undercover$/}
    ${1}      | ${/แล้วเลือกคนที่คิดว่าเป็น Undercover หรือ White Guy$/}
  `('whiteGuys = $whiteGuys', ({ whiteGuys, text }) => {
    describe('display', () => {
      it('should say who to look for', () => {
        const settings = {
          category: Category.Mix,
          undercovers: 1,
          whiteGuys,
        };

        renderStage({ room: { ...MOCK_ROOM, settings } });

        expect(screen.getByText(text)).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('vote is a runoff', () => {
    describe('display', () => {
      it('should say so', () => {
        renderStage({}, { ...MOCK_STAGE, runoff: true });

        expect(
          screen
            .getByRole('heading', { name: 'คะแนนเสมอ โหวตตัดสินกัน' })
            .getAttribute('tabindex'),
        ).toBe('-1');
      });
    });
  });

  describe('viewer has voted', () => {
    describe('display', () => {
      it('should wait for the others', () => {
        renderStage({}, { ...MOCK_STAGE, selfVoted: true });

        expect(screen.getByText('โหวตแล้ว รอเพื่อนที่เหลือ')).toBeInstanceOf(
          HTMLElement,
        );
        expect(BallotSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('viewer is eliminated', () => {
    describe('display', () => {
      it('should not offer the ballot', () => {
        getViewerSpy.mockReturnValueOnce(
          buildPlayer({ id: 'a', alive: false }),
        );

        renderStage();

        expect(screen.getByText('คุณออกจากเกมแล้ว รอดูผลโหวต')).toBeInstanceOf(
          HTMLElement,
        );
        expect(BallotSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('voter is disconnected', () => {
    describe('display', () => {
      it('should let the host close the vote', () => {
        renderStage({ room: MOCK_AWAY_ROOM });

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            variant: 'text',
            disabled: false,
            onClick: expect.any(Function),
            children: 'จบโหวตเมื่อคนที่เชื่อมต่อโหวตครบ',
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should close the vote when click the close button', () => {
        renderStage({ room: MOCK_AWAY_ROOM });

        act(() => ButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK));

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'closeVote',
        });
      });
    });
  });

  describe('voter is disconnected and viewer is a guest', () => {
    describe('display', () => {
      it('should not offer to close the vote', () => {
        isViewerHostSpy.mockReturnValueOnce(false);

        renderStage({ room: MOCK_AWAY_ROOM });

        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('voter is disconnected and nobody has voted', () => {
    describe('display', () => {
      it('should lock closing', () => {
        renderStage({ room: MOCK_AWAY_ROOM }, { ...MOCK_STAGE, cast: 0 });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('voter is disconnected and nothing can be sent', () => {
    describe('display', () => {
      it('should lock closing', () => {
        renderStage({ room: MOCK_AWAY_ROOM, isDisabled: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });
});
