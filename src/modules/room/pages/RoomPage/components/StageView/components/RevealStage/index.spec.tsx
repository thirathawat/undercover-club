import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { Category, Phase } from 'modules/connection/constants';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('<RevealStage />', async () => {
  const MOCK_ROOM = buildRoom({
    stage: { phase: Phase.Reveal },
    players: [
      buildPlayer({ id: 'a' }),
      buildPlayer({ id: 'b', ready: true }),
      buildPlayer({ id: 'c' }),
    ],
  });
  const MOCK_WHITE_GUY_ROOM = {
    ...MOCK_ROOM,
    settings: { category: Category.Food, undercovers: 1, whiteGuys: 1 },
  };
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const sendCommandSpy = vi.fn();
  const getViewerSpy = vi.fn().mockReturnValue(buildPlayer({ id: 'a' }));
  vi.doMock('modules/room/utils/getViewer', () => ({ default: getViewerSpy }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: RevealStage } = await import('.');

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
        <RevealStage />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask to remember the word and count who is ready', () => {
        const { container } = renderStage();

        expect(
          screen
            .getByRole('heading', { name: 'ดูคำลับ แล้วเก็บไว้ในใจ' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(screen.getByRole('status').textContent).toBe('1 / 3 คนพร้อมแล้ว');
        expect(getViewerSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: `${panel.action} ${panel.spaced}`,
            disabled: false,
            onClick: expect.any(Function),
            children: expect.anything(),
          },
          undefined,
        );
        expect(container.textContent).toContain('จำคำแล้ว พร้อมเล่น');
      });
    });

    describe('event', () => {
      it('should confirm the secret when click the button', () => {
        renderStage();

        act(() => ButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK));

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'confirmSecret',
        });
      });
    });
  });

  describe('White Guy is on', () => {
    describe('display', () => {
      it('should not mention a word', () => {
        const { container } = renderStage({ room: MOCK_WHITE_GUY_ROOM });

        expect(
          screen
            .getByRole('heading', { name: 'ดูข้อมูลลับ แล้วเก็บไว้ในใจ' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText(
            'ดูข้อมูลลับของคุณโดยไม่ให้เพื่อนเห็นจอ เมื่อจำได้แล้ว กดพร้อมเพื่อรอเพื่อน',
          ),
        ).toBeInstanceOf(HTMLElement);
        expect(container.textContent).toContain('จำข้อมูลแล้ว พร้อมเล่น');
      });
    });
  });

  describe('White Guy is on and viewer is ready', () => {
    describe('display', () => {
      it('should not mention a word while waiting', () => {
        getViewerSpy.mockReturnValueOnce(buildPlayer({ id: 'a', ready: true }));

        renderStage({ room: MOCK_WHITE_GUY_ROOM });

        expect(
          screen.getByText('คุณพร้อมแล้ว รอให้เพื่อนดูข้อมูลลับครบทุกคน'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('a player has left', () => {
    describe('display', () => {
      it('should count only those still playing', () => {
        const left = buildPlayer({ id: 'd', alive: false, ready: true });

        renderStage({
          room: { ...MOCK_ROOM, players: [...MOCK_ROOM.players, left] },
        });

        expect(screen.getByRole('status').textContent).toBe('1 / 3 คนพร้อมแล้ว');
      });
    });
  });

  describe('viewer is ready', () => {
    describe('display', () => {
      it('should wait for the others', () => {
        getViewerSpy.mockReturnValueOnce(buildPlayer({ id: 'a', ready: true }));

        const { container } = renderStage();

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
        expect(container.textContent).toContain('พร้อมแล้ว รอเพื่อน');
        expect(
          screen.getByText('คุณพร้อมแล้ว รอให้เพื่อนจำคำลับครบทุกคน'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should disable the button', () => {
        renderStage({ isDisabled: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });
});
