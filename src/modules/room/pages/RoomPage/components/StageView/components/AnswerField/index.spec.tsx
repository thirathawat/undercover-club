import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef } from 'react';
import { describe, expect, it, vi } from 'vitest';
import AnswerField from '.';

describe('<AnswerField />', () => {
  const onChangeSpy = vi.fn();

  const defaultProps = {
    label: 'คำใบ้',
    placeholder: 'เช่น เจอตอนเช้า',
    value: 'ชา',
    isDisabled: false,
    onChange: onChangeSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the value and describe its length', () => {
        render(<AnswerField {...defaultProps} />);

        const input = screen.getByLabelText<HTMLInputElement>('คำใบ้');
        expect(input.value).toBe('ชา');
        expect(input.maxLength).toBe(80);
        expect(input.placeholder).toBe('เช่น เจอตอนเช้า');
        expect(
          document.getElementById(input.getAttribute('aria-describedby') ?? '')
            ?.textContent,
        ).toBe('2/80 ตัวอักษร');
      });

      it('should give access to the input', () => {
        const ref = createRef<HTMLInputElement>();

        render(<AnswerField {...defaultProps} ref={ref} />);

        expect(ref.current).toBe(screen.getByLabelText('คำใบ้'));
      });
    });

    describe('event', () => {
      it('should call onChange() with the text when typing', async () => {
        render(<AnswerField {...defaultProps} />);

        await userEvent.type(screen.getByLabelText('คำใบ้'), 'น');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('ชาน');
      });
    });
  });

  describe('field is disabled', () => {
    describe('display', () => {
      it('should not take text', () => {
        render(<AnswerField {...defaultProps} isDisabled />);

        expect(screen.getByLabelText<HTMLInputElement>('คำใบ้').disabled).toBe(
          true,
        );
      });
    });
  });
});
