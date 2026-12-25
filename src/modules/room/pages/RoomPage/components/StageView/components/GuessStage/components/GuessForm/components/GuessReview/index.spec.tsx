import { act, render, screen } from '@testing-library/react';
import { createRef, type MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';

describe('<GuessReview />', async () => {
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const onEditSpy = vi.fn();
  const onConfirmSpy = vi.fn();
  const ButtonSpy = vi.fn(({ ref, children }: ButtonProps) => (
    <button ref={ref} type="button">
      {children}
    </button>
  ));
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: GuessReview } = await import('.');

  const defaultProps = {
    confirmRef: null,
    guess: 'ชา',
    isDisabled: false,
    onEdit: onEditSpy,
    onConfirm: onConfirmSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the guess with a warning', () => {
        const confirmRef = createRef<HTMLButtonElement>();

        render(<GuessReview {...defaultProps} confirmRef={confirmRef} />);

        expect(screen.getByText('คำตอบที่กำลังจะส่ง')).toBeInstanceOf(HTMLElement);
        expect(screen.getByText('“ชา”')).toBeInstanceOf(HTMLElement);
        expect(
          screen.getByText('ส่งแล้วแก้ไม่ได้ และผลจะเปิดให้ทุกคนเห็น'),
        ).toBeInstanceOf(HTMLElement);
        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          {
            variant: 'secondary',
            disabled: false,
            onClick: onEditSpy,
            children: 'กลับไปแก้',
          },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          2,
          {
            ref: confirmRef,
            disabled: false,
            onClick: onConfirmSpy,
            children: 'ยืนยันคำตอบสุดท้าย',
          },
          undefined,
        );
        expect(confirmRef.current).toBe(
          screen.getByRole('button', { name: 'ยืนยันคำตอบสุดท้าย' }),
        );
      });
    });

    describe('event', () => {
      it('should call onEdit() when click the edit button', () => {
        render(<GuessReview {...defaultProps} />);

        act(() => ButtonSpy.mock.calls[0]?.[0].onClick?.(MOCK_CLICK));

        expect(onEditSpy).toHaveBeenCalledExactlyOnceWith(MOCK_CLICK);
        expect(onConfirmSpy).not.toHaveBeenCalled();
      });

      it('should call onConfirm() when click the confirm button', () => {
        render(<GuessReview {...defaultProps} />);

        act(() => ButtonSpy.mock.calls[1]?.[0].onClick?.(MOCK_CLICK));

        expect(onConfirmSpy).toHaveBeenCalledExactlyOnceWith(MOCK_CLICK);
        expect(onEditSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should lock both buttons', () => {
        render(<GuessReview {...defaultProps} isDisabled />);

        expect(ButtonSpy.mock.calls.map(([{ disabled }]) => disabled)).toEqual([
          true,
          true,
        ]);
      });
    });
  });
});
