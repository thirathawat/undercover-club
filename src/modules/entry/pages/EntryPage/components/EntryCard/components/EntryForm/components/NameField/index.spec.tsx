import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import NameField from '.';
import type { NameFieldProps } from './types';

describe('<NameField />', () => {
  const onChangeSpy = vi.fn<NameFieldProps['onChange']>();
  const defaultProps: NameFieldProps = {
    value: 'มิ้นท์',
    isDisabled: false,
    onChange: onChangeSpy,
  };

  const input = () => screen.getByLabelText<HTMLInputElement>('ชื่อเล่น');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the required nickname with its hint', () => {
        render(<NameField {...defaultProps} />);

        expect(input().value).toBe('มิ้นท์');
        expect(input().placeholder).toBe('ชื่อที่เพื่อนเรียก');
        expect(input().required).toBe(true);
        expect(input().disabled).toBe(false);
        expect(input().autocomplete).toBe('nickname');
        expect(input().maxLength).toBe(20);
      });
    });

    describe('event', () => {
      it('should call onChange() with the text when type', async () => {
        const user = userEvent.setup();
        render(<NameField {...defaultProps} value="" />);

        await user.type(input(), 'M');

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith('M');
      });
    });
  });

  describe('the name has 20 characters', () => {
    describe('event', () => {
      it('should not accept another one when type', async () => {
        const user = userEvent.setup();
        render(<NameField {...defaultProps} value={'ก'.repeat(20)} />);

        await user.type(input(), 'x');

        expect(onChangeSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should disable the input', () => {
        render(<NameField {...defaultProps} isDisabled />);

        expect(input().disabled).toBe(true);
      });
    });
  });
});
