import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildRoom from 'testUtils/buildRoom';

describe('<SkipGuess />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const sendCommandSpy = vi.fn();
  // NOTE: The stub attaches the ref, so that focus moves can be seen.
  const ButtonSpy = vi.fn(({ ref, children }: ButtonProps) => (
    <button ref={ref} type="button">
      {children}
    </button>
  ));
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: SkipGuess } = await import('.');

  const renderSkip = (value: Partial<RoomContextValue> = {}) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <SkipGuess guesserName="บีม" />
      </RoomContext>,
    );
  const getButton = (name: string) => screen.getByRole('button', { name });
  const click = (label: string) =>
    act(() =>
      ButtonSpy.mock.calls
        .filter(([{ children }]) => children === label)
        .at(-1)?.[0]
        .onClick?.(MOCK_CLICK),
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer to skip', () => {
        renderSkip();

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            ref: expect.anything(),
            className: panel.action,
            variant: 'secondary',
            disabled: false,
            onClick: expect.any(Function),
            children: 'ข้ามการทายคำ',
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should ask again before skipping when click the skip button', () => {
        renderSkip();

        click('ข้ามการทายคำ');

        expect(
          screen.getByText('บีม หลุดการเชื่อมต่อ การข้ามจะทำให้คำตอบสุดท้ายไม่ถูกส่ง'),
        ).toBeInstanceOf(HTMLElement);
        expect(document.activeElement).toBe(getButton('ยืนยันข้ามการทายคำ'));
        expect(sendCommandSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('second press is asked for', () => {
    describe('event', () => {
      it('should skip the guess when confirmed', () => {
        renderSkip();
        click('ข้ามการทายคำ');

        click('ยืนยันข้ามการทายคำ');

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'skipGuess',
        });
      });

      it('should go back when cancelled', () => {
        renderSkip();
        click('ข้ามการทายคำ');

        click('รอต่อ');

        expect(document.activeElement).toBe(getButton('ข้ามการทายคำ'));
        expect(sendCommandSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should lock the button', () => {
        renderSkip({ isDisabled: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('nothing can be sent while asking again', () => {
    describe('display', () => {
      it('should lock both buttons', () => {
        const { rerender } = renderSkip();
        click('ข้ามการทายคำ');

        rerender(
          <RoomContext
            value={{
              room: MOCK_ROOM,
              isDisabled: true,
              sendCommand: sendCommandSpy,
            }}
          >
            <SkipGuess guesserName="บีม" />
          </RoomContext>,
        );

        expect(
          ButtonSpy.mock.calls.slice(-2).map(([{ disabled }]) => disabled),
        ).toEqual([true, true]);
      });
    });
  });
});
