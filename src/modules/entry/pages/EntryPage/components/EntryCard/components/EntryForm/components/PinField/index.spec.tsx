import { act, fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Eye, EyeOff } from 'lucide-react';
import type { MouseEvent, ReactNode, SyntheticEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { IconButtonProps } from 'common/components/IconButton/types';
import styles from './styles.module.css';
import type { PinFieldProps } from './types';

describe('<PinField />', async () => {
  const MOCK_CLICK_EVENT = {} as MouseEvent<HTMLButtonElement>;

  const IconButtonSpy = vi.fn<(props: IconButtonProps) => ReactNode>(
    (props) => props.children,
  );
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: PinField } = await import('.');

  const onSubmitSpy = vi.fn<(event: SyntheticEvent<HTMLFormElement>) => void>(
    (event) => event.preventDefault(),
  );
  const defaultProps: PinFieldProps = { isKnown: false, isDisabled: false };

  const renderInForm = (props: PinFieldProps) =>
    render(
      <form onSubmit={onSubmitSpy}>
        <PinField {...props} />
        <button type="submit">send</button>
      </form>,
    );
  const input = () => screen.getByLabelText<HTMLInputElement>('ตั้ง PIN 6 หลัก');
  const send = () => screen.getByRole('button', { name: 'send' });
  const visibilityButton = (label: string, isDisabled: boolean) => ({
    className: styles.visibility,
    'aria-label': label,
    disabled: isDisabled,
    onClick: expect.any(Function),
    children: expect.anything(),
  });
  const clickVisibility = () =>
    act(() => IconButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK_EVENT));
  const icon = () => IconButtonSpy.mock.lastCall?.[0].children;
  const descriptions = () =>
    (input().getAttribute('aria-describedby') ?? '')
      .split(' ')
      .map((id) => document.getElementById(id)?.textContent);

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask for a new masked PIN of six digits', () => {
        renderInForm(defaultProps);

        expect(input().type).toBe('password');
        expect(input().inputMode).toBe('numeric');
        expect(input().pattern).toBe('[0-9]{6}');
        expect(input().maxLength).toBe(6);
        expect(input().autocomplete).toBe('off');
        expect(input().name).toBe('pin');
        expect(input().required).toBe(true);
        expect(input().disabled).toBe(false);
        expect(input().getAttribute('aria-invalid')).toBe('false');
        expect(descriptions()).toEqual([
          'จำ PIN นี้ไว้ใช้กลับเข้าห้อง และไม่ควรใช้รหัสผ่านสำคัญ',
        ]);
        expect(screen.queryByRole('alert')).toBeNull();
      });

      it('should offer to show the PIN', () => {
        renderInForm(defaultProps);

        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          visibilityButton('แสดง PIN', false),
          undefined,
        );
        expect(icon()).toMatchObject({ type: Eye });
      });
    });

    describe('event', () => {
      it('should show and hide the PIN when click the visibility button', () => {
        renderInForm(defaultProps);

        clickVisibility();

        expect(input().type).toBe('text');
        expect(IconButtonSpy).toHaveBeenCalledTimes(2);
        expect(IconButtonSpy).toHaveBeenNthCalledWith(
          2,
          visibilityButton('ซ่อน PIN', false),
          undefined,
        );
        expect(icon()).toMatchObject({ type: EyeOff });

        clickVisibility();

        expect(input().type).toBe('password');
        expect(IconButtonSpy).toHaveBeenCalledTimes(3);
        expect(IconButtonSpy).toHaveBeenNthCalledWith(
          3,
          visibilityButton('แสดง PIN', false),
          undefined,
        );
        expect(icon()).toMatchObject({ type: Eye });
      });

      it('should let the form submit six digits', async () => {
        const user = userEvent.setup();
        renderInForm(defaultProps);
        await user.type(input(), '012345');

        await user.click(send());

        expect(onSubmitSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ type: 'submit' }),
        );
        expect(screen.queryByRole('alert')).toBeNull();
      });

      it('should stop at six digits when type', async () => {
        const user = userEvent.setup();
        renderInForm(defaultProps);

        await user.type(input(), '0123456');

        expect(input().value).toBe('012345');
      });
    });
  });

  describe('the PIN is known', () => {
    describe('display', () => {
      it('should ask for the PIN that was set', () => {
        renderInForm({ ...defaultProps, isKnown: true });

        const known = screen.getByLabelText<HTMLInputElement>('PIN 6 หลัก');
        expect(known.name).toBe('pin');
        expect(screen.getByText('กรอก PIN ที่ตั้งไว้สำหรับห้องนี้')).toBeInstanceOf(
          HTMLElement,
        );
      });
    });
  });

  describe.each`
    value
    ${'12a'}
    ${'12345'}
    ${'12345a'}
  `('the PIN is malformed, value = $value', ({ value }) => {
    describe('event', () => {
      it('should explain it at the field, focus it and send nothing when submit', async () => {
        const user = userEvent.setup();
        renderInForm(defaultProps);
        await user.type(input(), value);

        await user.click(send());

        expect(screen.getByRole('alert').textContent).toBe(
          'กรอก PIN เป็นตัวเลข 6 หลัก',
        );
        expect(document.activeElement).toBe(input());
        expect(input().getAttribute('aria-invalid')).toBe('true');
        expect(descriptions()).toEqual([
          'จำ PIN นี้ไว้ใช้กลับเข้าห้อง และไม่ควรใช้รหัสผ่านสำคัญ',
          'กรอก PIN เป็นตัวเลข 6 หลัก',
        ]);
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });

      it('should drop the explanation when type again', async () => {
        const user = userEvent.setup();
        renderInForm(defaultProps);
        await user.type(input(), value);
        await user.click(send());

        await user.type(input(), '{Backspace}');

        expect(screen.queryByRole('alert')).toBeNull();
        expect(input().getAttribute('aria-invalid')).toBe('false');
      });
    });
  });

  describe('the PIN is empty', () => {
    describe('event', () => {
      it('should keep the message of the browser away', () => {
        renderInForm(defaultProps);
        const event = new Event('invalid', { cancelable: true });

        fireEvent(input(), event);

        expect(event.defaultPrevented).toBe(true);
      });

      it('should explain it when submit', async () => {
        const user = userEvent.setup();
        renderInForm(defaultProps);

        await user.click(send());

        expect(screen.getByRole('alert').textContent).toBe(
          'กรอก PIN เป็นตัวเลข 6 หลัก',
        );
        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should disable the input and the visibility button', () => {
        renderInForm({ ...defaultProps, isDisabled: true });

        expect(input().disabled).toBe(true);
        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          visibilityButton('แสดง PIN', true),
          undefined,
        );
      });
    });
  });
});
