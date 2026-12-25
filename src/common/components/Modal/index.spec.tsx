import { act, fireEvent, render, screen } from '@testing-library/react';
import type { ReactNode, RefObject } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { IconButtonProps } from 'common/components/IconButton/types';
import type {
  UseModalDialogParams,
  UseModalDialogReturn,
} from './hooks/useModalDialog/types';
import styles from './styles.module.css';

describe('<Modal />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type IconButtonSpyProps = Omit<IconButtonProps, 'onClick'> & {
    onClick?: () => void;
  };

  const onCloseSpy = vi.fn<() => void>();
  const useModalDialogSpy =
    vi.fn<(params: UseModalDialogParams) => UseModalDialogReturn>();
  const IconButtonSpy = vi.fn<(props: IconButtonSpyProps) => ReactNode>(
    () => null,
  );
  vi.doMock('./hooks/useModalDialog', () => ({ default: useModalDialogSpy }));
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: Modal } = await import('.');

  const defaultProps = {
    title: 'กติกา',
    onClose: onCloseSpy,
    children: <p>เนื้อหา</p>,
  };

  const createRefs = () => ({
    dialogRef: { current: null } as RefObject<HTMLDialogElement | null>,
    titleRef: { current: null } as RefObject<HTMLHeadingElement | null>,
  });

  // NOTE: Only the mocked hook opens the dialog, so queries include hidden ones.
  const dialog = () => screen.getByRole('dialog', { hidden: true });

  // NOTE: jsdom does not turn Escape into the cancel event of a dialog.
  const pressEscape = () => {
    const event = new Event('cancel', { cancelable: true });
    fireEvent(dialog(), event);
    return event;
  };

  // NOTE: A browser may close a dialog on Escape without asking first.
  const forceClose = () => {
    dialog().removeAttribute('open');
    fireEvent(dialog(), new Event('close'));
  };

  beforeEach(() => {
    useModalDialogSpy.mockReturnValue(createRefs());
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should hand the dialog and its title to the dialog hook', () => {
        const refs = createRefs();
        useModalDialogSpy.mockReturnValue(refs);

        render(<Modal {...defaultProps} />);

        expect(useModalDialogSpy).toHaveBeenCalledExactlyOnceWith({
          isBusy: false,
        });
        const title = screen.getByRole('heading', {
          hidden: true,
          name: 'กติกา',
        });
        expect(refs.dialogRef.current).toBe(dialog());
        expect(refs.titleRef.current).toBe(title);
        expect(title.getAttribute('tabindex')).toBe('-1');
      });

      it('should show its children in a dialog named by its title', () => {
        render(<Modal {...defaultProps} />);

        const title = screen.getByRole('heading', {
          hidden: true,
          name: 'กติกา',
        });
        expect(dialog().getAttribute('aria-labelledby')).toBe(title.id);
        expect(dialog().ariaBusy).toBe('false');
        expect(dialog().contains(screen.getByText('เนื้อหา'))).toBe(true);
      });

      it('should offer a close button with an icon', () => {
        render(<Modal {...defaultProps} />);

        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.close,
            'aria-label': 'ปิด',
            disabled: false,
            onClick: onCloseSpy,
            children: expect.anything(),
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should call onClose() when the close button calls onClick()', () => {
        render(<Modal {...defaultProps} />);
        expect(onCloseSpy).not.toHaveBeenCalled();

        act(() => {
          IconButtonSpy.mock.lastCall?.[0].onClick?.();
        });

        expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call onClose() and leave closing to the owner when press Escape', () => {
        render(<Modal {...defaultProps} />);

        const event = pressEscape();

        expect(event.defaultPrevented).toBe(true);
        expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
      });

      it('should call onClose() when the browser closes the dialog', () => {
        render(<Modal {...defaultProps} />);

        forceClose();

        expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });

  describe('dialog was closed and opened again at once', () => {
    describe('event', () => {
      it('should ignore the late close event', () => {
        render(<Modal {...defaultProps} />);
        dialog().setAttribute('open', '');

        fireEvent(dialog(), new Event('close'));

        expect(onCloseSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('dialog is busy', () => {
    describe('display', () => {
      it('should say it is busy and disable the close button', () => {
        render(<Modal {...defaultProps} isBusy />);

        expect(useModalDialogSpy).toHaveBeenCalledExactlyOnceWith({
          isBusy: true,
        });
        expect(dialog().ariaBusy).toBe('true');
        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ disabled: true }),
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should stay open without calling onClose() when press Escape', () => {
        render(<Modal {...defaultProps} isBusy />);

        const event = pressEscape();

        expect(event.defaultPrevented).toBe(true);
        expect(onCloseSpy).not.toHaveBeenCalled();
      });

      it('should open again on its title when the browser closes the dialog', () => {
        render(<Modal {...defaultProps} isBusy />);

        forceClose();

        expect(dialog()).toHaveProperty('open', true);
        expect(document.activeElement).toBe(
          screen.getByRole('heading', { name: 'กติกา' }),
        );
        expect(onCloseSpy).not.toHaveBeenCalled();
      });
    });
  });
});
