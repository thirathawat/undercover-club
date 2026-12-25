import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { SubmitEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import styles from './styles.module.css';

describe('<IconButton />', async () => {
  const onClickSpy = vi.fn();
  const onSubmitSpy = vi.fn((event: SubmitEvent) => event.preventDefault());

  const { default: IconButton } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the button with its label and show the icon', () => {
        render(<IconButton aria-label="ปิด">x</IconButton>);

        expect(screen.getByRole('button', { name: 'ปิด' }).textContent).toBe(
          'x',
        );
      });

      it('should keep the class name given to it', () => {
        render(<IconButton className="extra" aria-label="ปิด" />);

        expect(screen.getByRole('button').classList).toContain('extra');
        expect(screen.getByRole('button').classList).toContain(styles.button);
      });
    });

    describe('event', () => {
      it('should call onClick() when click the button', async () => {
        const user = userEvent.setup();
        render(<IconButton aria-label="ปิด" onClick={onClickSpy} />);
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
            <IconButton aria-label="ปิด" />
          </form>,
        );

        await user.click(screen.getByRole('button'));

        expect(onSubmitSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('button is disabled', () => {
    describe('event', () => {
      it('should not call onClick() when click the button', async () => {
        const user = userEvent.setup();
        render(<IconButton aria-label="ปิด" disabled onClick={onClickSpy} />);

        await user.click(screen.getByRole('button'));

        expect(onClickSpy).not.toHaveBeenCalled();
      });
    });
  });
});
