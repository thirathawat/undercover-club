import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('useModalDialog()', async () => {
  const { default: useModalDialog } = await import('.');

  interface DialogProps {
    isBusy?: boolean;
    onDone?: () => void;
  }

  function Dialog({ isBusy = false, onDone }: DialogProps) {
    const { dialogRef, titleRef } = useModalDialog({ isBusy });

    return (
      <dialog ref={dialogRef}>
        <h2 ref={titleRef} tabIndex={-1}>
          หัวข้อ
        </h2>
        <button type="button" onClick={onDone}>
          ข้างใน
        </button>
      </dialog>
    );
  }

  function Example() {
    const [isOpen, setIsOpen] = useState(false);
    const handleOpen = () => setIsOpen(true);
    const handleDone = () => setIsOpen(false);

    return (
      <>
        <button type="button" onClick={handleOpen}>
          เปิด
        </button>
        {isOpen && <Dialog onDone={handleDone} />}
      </>
    );
  }

  const title = () => screen.getByRole('heading', { name: 'หัวข้อ' });

  describe('normal behavior', () => {
    it('should open the dialog and focus its title', () => {
      render(<Dialog />);

      expect(screen.getByRole('dialog')).toHaveProperty('open', true);
      expect(document.activeElement).toBe(title());
    });

    it('should close the dialog and return focus to the opener on unmount', async () => {
      const user = userEvent.setup();
      render(<Example />);
      const opener = screen.getByRole('button', { name: 'เปิด' });
      await user.click(opener);
      const dialog = screen.getByRole('dialog');

      await user.click(screen.getByRole('button', { name: 'ข้างใน' }));

      expect(dialog).toHaveProperty('open', false);
      expect(document.activeElement).toBe(opener);
    });

    it('should leave the focus where it is on a rerender', () => {
      const { rerender } = render(<Dialog />);
      screen.getByRole('button', { name: 'ข้างใน' }).focus();

      rerender(<Dialog />);

      expect(document.activeElement).toBe(
        screen.getByRole('button', { name: 'ข้างใน' }),
      );
    });
  });

  describe.each`
    from     | to
    ${false} | ${true}
    ${true}  | ${false}
  `('isBusy changes from $from to $to', ({ from, to }) => {
    it('should focus the title again', () => {
      const { rerender } = render(<Dialog isBusy={from} />);
      screen.getByRole('button', { name: 'ข้างใน' }).focus();

      rerender(<Dialog isBusy={to} />);

      expect(document.activeElement).toBe(title());
    });
  });

  describe('opener has left the page', () => {
    it('should not try to focus it on unmount', () => {
      const opener = document.createElement('button');
      document.body.append(opener);
      opener.focus();
      const focusSpy = vi.spyOn(opener, 'focus');
      const { unmount } = render(<Dialog />);
      opener.remove();

      unmount();

      expect(focusSpy).not.toHaveBeenCalled();
    });
  });
});
