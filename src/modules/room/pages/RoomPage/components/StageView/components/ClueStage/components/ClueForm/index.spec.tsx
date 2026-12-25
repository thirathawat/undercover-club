import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import type { AnswerFieldProps } from 'modules/room/pages/RoomPage/components/StageView/components/AnswerField/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildRoom from 'testUtils/buildRoom';

describe('<ClueForm />', async () => {
  const MOCK_ROOM = buildRoom();

  const sendCommandSpy = vi.fn();
  const AnswerFieldSpy = vi.fn<(props: AnswerFieldProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/AnswerField',
    () => ({ default: AnswerFieldSpy }),
  );
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: ClueForm } = await import('.');

  const renderForm = (value: Partial<RoomContextValue> = {}) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <ClueForm />
      </RoomContext>,
    );
  const type = (text: string) =>
    act(() => AnswerFieldSpy.mock.lastCall?.[0].onChange(text));

  describe('normal behavior', () => {
    describe('display', () => {
      it('should start empty and not ready to send', () => {
        const { container } = renderForm();

        expect(AnswerFieldSpy).toHaveBeenCalledExactlyOnceWith(
          {
            label: 'คำใบ้ของคุณ',
            placeholder: 'เช่น เจอตอนเช้า',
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
            children: expect.anything(),
          },
          undefined,
        );
        expect(container.textContent).toContain('ส่งคำใบ้');
        expect(
          screen.getByText('ส่งแล้วบันทึกในสมุดคำใบ้ และไปตาถัดไป'),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('text is blank', () => {
    describe('display', () => {
      it('should not be ready to send', () => {
        renderForm();

        type('   ');

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('clue is typed', () => {
    describe('display', () => {
      it('should be ready to send', () => {
        renderForm();

        type(' เจอตอนเช้า ');

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(false);
      });
    });

    describe('event', () => {
      it('should send the trimmed clue and keep the text when submitted', () => {
        const { container } = renderForm();
        type(' เจอตอนเช้า ');

        const form = container.querySelector('form') as HTMLFormElement;
        const isNotPrevented = fireEvent.submit(form);

        expect(isNotPrevented).toBe(false);
        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'giveClue',
          text: 'เจอตอนเช้า',
        });
        expect(AnswerFieldSpy.mock.lastCall?.[0].value).toBe(' เจอตอนเช้า ');
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should lock the form even with text', () => {
        renderForm({ isDisabled: true });

        type('ชา');

        expect(AnswerFieldSpy.mock.lastCall?.[0].isDisabled).toBe(true);
        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });
});
