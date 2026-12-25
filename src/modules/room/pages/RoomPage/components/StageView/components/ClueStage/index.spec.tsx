import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import { AvatarSize } from 'common/components/Avatar/constants';
import type { AvatarProps } from 'common/components/Avatar/types';
import type { ButtonProps } from 'common/components/Button/types';
import { Phase } from 'modules/connection/constants';
import type { StageOf } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('<ClueStage />', async () => {
  const MOCK_STAGE: StageOf<Phase.Clue> = { phase: Phase.Clue, speakerId: 'b' };
  const MOCK_ROOM = buildRoom({ stage: MOCK_STAGE, round: 2 });
  const MOCK_SPEAKER = buildPlayer({ id: 'b', avatar: 3 });
  const MOCK_AWAY_SPEAKER = buildPlayer({ id: 'b', connected: false });
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const sendCommandSpy = vi.fn();
  const findPlayerSpy = vi.fn().mockReturnValue(MOCK_SPEAKER);
  const getViewerSpy = vi.fn().mockReturnValue(buildPlayer({ id: 'a' }));
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  vi.doMock('modules/room/utils/getViewer', () => ({ default: getViewerSpy }));
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  const ClueFormSpy = vi.fn(() => null);
  vi.doMock('./components/ClueForm', () => ({ default: ClueFormSpy }));

  const { default: ClueStage } = await import('.');

  const renderStage = (value: Partial<RoomContextValue> = {}) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <ClueStage stage={MOCK_STAGE} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say whose turn it is and wait', () => {
        renderStage();

        expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
          players: MOCK_ROOM.players,
          id: 'b',
        });
        expect(getViewerSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { index: 3, size: AvatarSize.Large },
          undefined,
        );
        expect(screen.getByText('รอบ 2 · ให้คำใบ้').dataset.ownTurn).toBe(
          'false',
        );
        expect(
          screen
            .getByRole('heading', { name: 'ตาของ ชื่อ-b' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(screen.getByText('ฟังเพื่อน แล้วลองจับพิรุธจากคำใบ้')).toBeInstanceOf(
          HTMLElement,
        );
        expect(screen.getByText('รอเพื่อนพิมพ์คำใบ้')).toBeInstanceOf(HTMLElement);
        expect(ClueFormSpy).not.toHaveBeenCalled();
        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('viewer is the speaker', () => {
    describe('display', () => {
      it('should ask for a clue', () => {
        findPlayerSpy.mockReturnValueOnce(buildPlayer({ id: 'a' }));

        renderStage();

        expect(
          screen
            .getByRole('heading', { name: 'ตาคุณแล้ว ใบ้ว่าอะไรดี?' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('พิมพ์หนึ่งคำหรือประโยคสั้น ๆ โดยไม่เฉลยคำลับ'),
        ).toBeInstanceOf(HTMLElement);
        expect(screen.getByText('รอบ 2 · ให้คำใบ้').dataset.ownTurn).toBe('true');
        expect(ClueFormSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
      });
    });
  });

  describe('viewer is eliminated', () => {
    describe('display', () => {
      it('should invite them to watch', () => {
        getViewerSpy.mockReturnValueOnce(
          buildPlayer({ id: 'a', alive: false }),
        );

        renderStage();

        expect(
          screen.getByText('คุณออกจากเกมแล้ว ดูเพื่อนเล่นต่อและย้อนดูคำใบ้ได้'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('speaker is disconnected', () => {
    describe('display', () => {
      it('should let the host skip them', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_SPEAKER);

        renderStage();

        expect(screen.getByText('ผู้เล่นหลุด รอกลับมาเชื่อมต่อ')).toBeInstanceOf(
          HTMLElement,
        );
        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: `${panel.action} ${panel.spaced}`,
            variant: 'secondary',
            disabled: false,
            onClick: expect.any(Function),
            children: 'ข้ามตาผู้เล่นที่หลุด',
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should skip the turn when click the skip button', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_SPEAKER);
        renderStage();

        act(() => ButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK));

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'skipSpeaker',
        });
      });
    });
  });

  describe('speaker is disconnected and viewer is a guest', () => {
    describe('display', () => {
      it('should not offer to skip', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_SPEAKER);
        isViewerHostSpy.mockReturnValueOnce(false);

        renderStage();

        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('speaker is disconnected and nothing can be sent', () => {
    describe('display', () => {
      it('should lock skipping', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_AWAY_SPEAKER);

        renderStage({ isDisabled: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('speaker is not in the room', () => {
    describe('display', () => {
      it('should render nothing', () => {
        findPlayerSpy.mockReturnValueOnce(undefined);

        const { container } = renderStage();

        expect(container.firstChild).toBeNull();
      });
    });
  });
});
