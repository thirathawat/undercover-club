import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import WhiteGuyToggle from '.';

describe('<WhiteGuyToggle />', () => {
  const onChangeSpy = vi.fn();

  const defaultProps = { value: 0, isDisabled: false, onChange: onChangeSpy };

  const getToggle = () =>
    screen.getByRole<HTMLButtonElement>('button', { name: 'เปิด White Guy' });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should say that White Guy is off', () => {
        render(<WhiteGuyToggle {...defaultProps} />);

        expect(getToggle().getAttribute('aria-pressed')).toBe('false');
        expect(getToggle().textContent).toBe('ปิดอยู่');
      });
    });

    describe('event', () => {
      it('should call onChange() with 1 when clicked', async () => {
        render(<WhiteGuyToggle {...defaultProps} />);

        await userEvent.click(getToggle());

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(1);
      });
    });
  });

  describe('White Guy is on', () => {
    describe('display', () => {
      it('should say so', () => {
        render(<WhiteGuyToggle {...defaultProps} value={1} />);

        expect(getToggle().getAttribute('aria-pressed')).toBe('true');
        expect(getToggle().textContent).toBe('เปิดอยู่');
      });
    });

    describe('event', () => {
      it('should call onChange() with 0 when clicked', async () => {
        render(<WhiteGuyToggle {...defaultProps} value={1} />);

        await userEvent.click(getToggle());

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(0);
      });
    });
  });

  describe('toggle is disabled', () => {
    describe('display', () => {
      it('should not be available', () => {
        render(<WhiteGuyToggle {...defaultProps} isDisabled />);

        expect(getToggle().disabled).toBe(true);
      });
    });
  });
});
