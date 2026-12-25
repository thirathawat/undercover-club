import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { createRef, type SubmitEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import styles from './styles.module.css';

describe('<Button />', async () => {
  const onClickSpy = vi.fn();
  const onSubmitSpy = vi.fn((event: SubmitEvent) => event.preventDefault());

  const { default: Button } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should look like a primary button', () => {
        render(<Button>เริ่ม</Button>);

        const button = screen.getByRole('button', { name: 'เริ่ม' });
        expect(button.classList).toContain(styles.primary);
        expect(button.getAttribute('type')).toBe('button');
      });

      it('should keep the class name given to it', () => {
        render(<Button className="extra">เริ่ม</Button>);

        expect(screen.getByRole('button').classList).toContain('extra');
        expect(screen.getByRole('button').classList).toContain(styles.button);
      });

      it('should give its button element to the ref', () => {
        const buttonRef = createRef<HTMLButtonElement>();

        render(<Button ref={buttonRef}>เริ่ม</Button>);

        expect(buttonRef.current).toBe(screen.getByRole('button'));
      });
    });

    describe('event', () => {
      it('should call onClick() when click the button', async () => {
        const user = userEvent.setup();
        render(<Button onClick={onClickSpy}>เริ่ม</Button>);
        expect(onClickSpy).not.toHaveBeenCalled();

        await user.click(screen.getByRole('button'));

        expect(onClickSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ type: 'click' }),
        );
      });

      it('should not submit the form around it when click the button', async () => {
        const user = userEvent.setup();
        render(
          <form onSubmit={onSubmitSpy}>
            <Button>เริ่ม</Button>
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe.each`
    variant
    ${'primary'}
    ${'secondary'}
    ${'danger'}
    ${'text'}
  `('variant = $variant', ({ variant }) => {
    describe('display', () => {
      it('should use the look of the variant', () => {
        render(<Button variant={variant}>เริ่ม</Button>);

        expect(screen.getByRole('button').classList).toContain(styles[variant]);
      });
    });
  });

  describe('type is submit', () => {
    describe('event', () => {
      it('should submit the form around it when click the button', async () => {
        const user = userEvent.setup();
        render(
          <form onSubmit={onSubmitSpy}>
            <Button type="submit">เริ่ม</Button>
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onSubmitSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ type: 'submit' }),
        );
      });
    });
  });

  describe('button is disabled', () => {
    describe('event', () => {
      it('should not call onClick() when click the button', async () => {
        const user = userEvent.setup();
        render(
          <Button disabled onClick={onClickSpy}>
            เริ่ม
          </Button>,
        );

        await user.click(screen.getByRole('button'));

        expect(onClickSpy).not.toHaveBeenCalled();
      });
    });
  });
});
