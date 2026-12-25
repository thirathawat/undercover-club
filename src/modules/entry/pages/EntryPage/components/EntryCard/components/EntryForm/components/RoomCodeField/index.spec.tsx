import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import RoomCodeField from '.';
import type { RoomCodeFieldProps } from './types';

describe('<RoomCodeField />', () => {
  const onChangeSpy = vi.fn<RoomCodeFieldProps['onChange']>();
  const defaultProps: RoomCodeFieldProps = {
    value: 'ABC234',
    isDisabled: false,
    onChange: onChangeSpy,
  };

  const input = () => screen.getByLabelText<HTMLInputElement>('รหัสห้อง 6 ตัว');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the required code', () => {
        render(<RoomCodeField {...defaultProps} />);

        expect(input().value).toBe('ABC234');
        expect(input().placeholder).toBe('ABC234');
        expect(input().required).toBe(true);
        expect(input().disabled).toBe(false);
        expect(input().validity.valid).toBe(true);
        expect(input().pattern).toBe('[A-Z2-9]{6}');
        expect(input().maxLength).toBe(6);
        expect(input().autocomplete).toBe('off');
        expect(input().getAttribute('autocapitalize')).toBe('characters');
      });
    });

    describe('event', () => {
      it('should call onChange() in capitals when type', async () => {
        const user = userEvent.setup();
        render(<RoomCodeField {...defaultProps} value="" />);

        await user.type(input(), 'a');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('A');
      });

      it('should not accept a seventh character when type', async () => {
        const user = userEvent.setup();
        render(<RoomCodeField {...defaultProps} />);

        await user.type(input(), 'x');

        expect(onChangeSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe.each`
    value
    ${'ABC120'}
    ${'ABC23'}
    ${'ABC-34'}
  `('a code that codes do not look like, value = $value', ({ value }) => {
    describe('display', () => {
      it('should mark it as not matching', () => {
        render(<RoomCodeField {...defaultProps} value={value} />);

        expect(input().validity.patternMismatch).toBe(true);
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should disable the input', () => {
        render(<RoomCodeField {...defaultProps} isDisabled />);

        expect(input().disabled).toBe(true);
      });
    });
  });
});
