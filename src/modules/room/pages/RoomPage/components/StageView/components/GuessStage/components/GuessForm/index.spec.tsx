import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import type { AnswerFieldProps } from 'modules/room/pages/RoomPage/components/StageView/components/AnswerField/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildRoom from 'testUtils/buildRoom';
import type { GuessReviewProps } from './components/GuessReview/types';

describe('<GuessForm />', async () => {
  const MOCK_ROOM = buildRoom();

  const sendCommandSpy = vi.fn();
  // NOTE: The stubs attach the refs, so that focus moves can be seen.
  const AnswerFieldSpy = vi.fn(({ ref }: AnswerFieldProps) => (
    <input ref={ref} />
  ));
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/AnswerField',
    () => ({ default: AnswerFieldSpy }),
  );
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  const GuessReviewSpy = vi.fn(({ confirmRef }: GuessReviewProps) => (
    <button ref={confirmRef} type="button" />
  ));
  vi.doMock('./components/GuessReview', () => ({ default: GuessReviewSpy }));

  const { default: GuessForm } = await import('.');

  const buildTree = (value: Partial<RoomContextValue> = {}) => (
    <RoomContext
      value={{
        room: MOCK_ROOM,
        isDisabled: false,
        sendCommand: sendCommandSpy,
        ...value,
      }}
    >
      <GuessForm />
    </RoomContext>
  );
  const type = (text: string) =>
    act(() => AnswerFieldSpy.mock.lastCall?.[0].onChange(text));
  const submit = () =>
    fireEvent.submit(
      screen.getByRole('textbox').closest('form') as HTMLFormElement,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should start empty and not ready to review', () => {
        const { container } = render(buildTree());

        expect(AnswerFieldSpy).toHaveBeenCalledExactlyOnceWith(
          {
            ref: expect.anything(),
            label: 'ทายคำลับของพลเมือง',
            placeholder: 'พิมพ์คำตอบสุดท้าย',
            value: '',
            isDisabled: false,
            onChange: expect.any(Function),
          },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: `${panel.action} ${panel.spaced}`,
            type: 'submit',
            disabled: true,
            children: 'ตรวจคำตอบก่อนส่ง',
          },
          undefined,
        );
        expect(container.textContent).toContain('ตรวจคำตอบก่อนส่ง');
        expect(GuessReviewSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('text is blank', () => {
    describe('display', () => {
      it('should not be ready to review', () => {
        render(buildTree());

        type('  ');

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('guess is typed', () => {
    describe('display', () => {
      it('should be ready to review', () => {
        render(buildTree());

        type(' ชาไทย ');

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(false);
      });
    });

    describe('event', () => {
      it('should show the trimmed guess and focus confirm when submitted', () => {
        render(buildTree());
        type(' ชาไทย ');

        const isNotPrevented = submit();

        expect(isNotPrevented).toBe(false);
        expect(GuessReviewSpy).toHaveBeenCalledExactlyOnceWith(
          {
            confirmRef: expect.anything(),
            guess: 'ชาไทย',
            isDisabled: false,
            onEdit: expect.any(Function),
            onConfirm: expect.any(Function),
          },
          undefined,
        );
        expect(document.activeElement).toBe(screen.getByRole('button'));
        expect(sendCommandSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('guess is reviewed', () => {
    describe('event', () => {
      it('should send the guess when confirmed', () => {
        render(buildTree());
        type(' ชาไทย ');
        submit();

        act(() => GuessReviewSpy.mock.lastCall?.[0].onConfirm());

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'guessWord',
          text: 'ชาไทย',
        });
      });

      it('should return to the typed text and focus it when editing', () => {
        render(buildTree());
        type(' ชาไทย ');
        submit();

        act(() => GuessReviewSpy.mock.lastCall?.[0].onEdit());

        expect(AnswerFieldSpy.mock.lastCall?.[0].value).toBe(' ชาไทย ');
        expect(document.activeElement).toBe(screen.getByRole('textbox'));
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should lock the form even with text', () => {
        render(buildTree({ isDisabled: true }));

        type('ชา');

        expect(AnswerFieldSpy.mock.lastCall?.[0].isDisabled).toBe(true);
        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('nothing can be sent during the review', () => {
    describe('display', () => {
      it('should lock the review', () => {
        const { rerender } = render(buildTree());
        type('ชา');
        submit();

        rerender(buildTree({ isDisabled: true }));

        expect(GuessReviewSpy.mock.lastCall?.[0].isDisabled).toBe(true);
      });
    });
  });
});
