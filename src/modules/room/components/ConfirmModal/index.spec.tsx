import { act, render, screen } from '@testing-library/react';
import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BannerProps } from 'common/components/Banner/types';
import type { ButtonProps } from 'common/components/Button/types';
import type { ModalProps } from 'common/components/Modal/types';
import type {
  UseConfirmationParams,
  UseConfirmationReturn,
} from './hooks/useConfirmation/types';
import styles from './styles.module.css';

describe('<ConfirmModal />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type ButtonSpyProps = Omit<ButtonProps, 'onClick'> & { onClick?: () => void };

  const MOCK_TEXTS = {
    title: 'ออกจากวงนี้?',
    description: 'กลับมาเล่นรอบนี้ไม่ได้',
    cancelLabel: 'อยู่ต่อ',
    confirmLabel: 'ออกจากห้อง',
    pendingTitle: 'กำลังออกจากวง…',
    pendingLabel: 'กำลังออก…',
    failureText: 'ยังยืนยันไม่ได้',
  };

  const onConfirmSpy = vi.fn<() => Promise<boolean>>();
  const onCloseSpy = vi.fn<() => void>();
  const confirmSpy = vi.fn<() => Promise<void>>();
  const useConfirmationSpy =
    vi.fn<(params: UseConfirmationParams) => UseConfirmationReturn>();
  const BannerSpy = vi.fn<(props: BannerProps) => ReactNode>(({ children }) => (
    <>{children}</>
  ));
  const ButtonSpy = vi.fn<(props: ButtonSpyProps) => ReactNode>(
    ({ children }) => <span>{children}</span>,
  );
  const ModalSpy = vi.fn<(props: ModalProps) => ReactNode>(({ children }) => (
    <>{children}</>
  ));
  vi.doMock('./hooks/useConfirmation', () => ({
    default: useConfirmationSpy,
  }));
  vi.doMock('common/components/Banner', () => ({ default: BannerSpy }));
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  vi.doMock('common/components/Modal', () => ({ default: ModalSpy }));

  const { default: ConfirmModal } = await import('.');

  const defaultProps = {
    ...MOCK_TEXTS,
    onConfirm: onConfirmSpy,
    onClose: onCloseSpy,
  };

  const mockConfirmation = (state: Partial<UseConfirmationReturn> = {}) =>
    useConfirmationSpy.mockReturnValue({
      isPending: false,
      hasFailed: false,
      confirm: confirmSpy,
      ...state,
    });

  beforeEach(() => {
    mockConfirmation();
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should follow the action it was given', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(useConfirmationSpy).toHaveBeenCalledExactlyOnceWith({
          onConfirm: onConfirmSpy,
          onClose: onCloseSpy,
        });
      });

      it('should ask in a modal with the title and description', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(ModalSpy).toHaveBeenCalledExactlyOnceWith(
          {
            title: 'ออกจากวงนี้?',
            isBusy: false,
            onClose: onCloseSpy,
            children: expect.anything(),
          },
          undefined,
        );
        expect(screen.getByText('กลับมาเล่นรอบนี้ไม่ได้')).toBeInstanceOf(
          HTMLParagraphElement,
        );
        expect(BannerSpy).not.toHaveBeenCalled();
      });

      it('should offer to cancel and to confirm', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          {
            variant: 'secondary',
            disabled: false,
            onClick: onCloseSpy,
            children: 'อยู่ต่อ',
          },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          2,
          {
            variant: 'danger',
            disabled: false,
            onClick: confirmSpy,
            children: expect.anything(),
          },
          undefined,
        );
        expect(screen.getByText('ออกจากห้อง')).toBeInstanceOf(HTMLElement);
        expect(document.querySelector('svg')).toBeNull();
      });
    });

    describe('event', () => {
      it('should close without confirming when the cancel button calls onClick()', () => {
        render(<ConfirmModal {...defaultProps} />);
        expect(onCloseSpy).not.toHaveBeenCalled();

        act(() => {
          ButtonSpy.mock.calls[0]?.[0].onClick?.();
        });

        expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
        expect(confirmSpy).not.toHaveBeenCalled();
      });

      it('should confirm when the confirm button calls onClick()', () => {
        render(<ConfirmModal {...defaultProps} />);
        expect(confirmSpy).not.toHaveBeenCalled();

        act(() => {
          ButtonSpy.mock.calls[1]?.[0].onClick?.();
        });

        expect(confirmSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });

  describe('confirm button has an icon', () => {
    describe('display', () => {
      it('should show it, hidden from screen readers', () => {
        render(<ConfirmModal {...defaultProps} confirmIcon={LogOut} />);

        const icon = document.querySelector('svg');
        expect(icon?.classList.contains('lucide-log-out')).toBe(true);
        expect(icon?.getAttribute('aria-hidden')).toBe('true');
      });
    });
  });

  describe('confirming is disabled', () => {
    describe('display', () => {
      it('should disable only the confirm button', () => {
        render(<ConfirmModal {...defaultProps} isConfirmDisabled />);

        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          expect.objectContaining({ disabled: false }),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ disabled: true }),
          undefined,
        );
      });
    });
  });

  describe('confirmation is pending', () => {
    beforeEach(() => {
      mockConfirmation({ isPending: true });
    });

    describe('display', () => {
      it('should keep the modal busy and say so in its title', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(ModalSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ title: 'กำลังออกจากวง…', isBusy: true }),
          undefined,
        );
      });

      it('should disable both buttons and show the pending label', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          expect.objectContaining({ disabled: true }),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ disabled: true }),
          undefined,
        );
        expect(screen.getByText('กำลังออก…')).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('confirmation failed', () => {
    beforeEach(() => {
      mockConfirmation({ hasFailed: true });
    });

    describe('display', () => {
      it('should explain the failure in an error banner', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(BannerSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.failure,
            tone: 'error',
            children: 'ยังยืนยันไม่ได้',
          },
          undefined,
        );
        expect(screen.getByText('ยังยืนยันไม่ได้')).toBeInstanceOf(HTMLElement);
      });

      it('should let the player try again or close the dialog', () => {
        render(<ConfirmModal {...defaultProps} />);

        expect(ModalSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ title: 'ออกจากวงนี้?', isBusy: false }),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          expect.objectContaining({ disabled: false, children: 'ปิดหน้าต่าง' }),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ disabled: false, onClick: confirmSpy }),
          undefined,
        );
      });
    });
  });
});
