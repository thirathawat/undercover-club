import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import type { ManualCopyProps } from './components/ManualCopy/types';

describe('<ShareBar />', async () => {
  const copySpy = vi.fn();
  const useCopySpy = vi.fn().mockReturnValue({ status: 'idle', copy: copySpy });
  const getInvitationLinkSpy = vi.fn().mockReturnValue('the-link');
  vi.doMock('./hooks/useCopy', () => ({ default: useCopySpy }));
  vi.doMock('./utils/getInvitationLink', () => ({
    default: getInvitationLinkSpy,
  }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  const ManualCopySpy = vi.fn<(props: ManualCopyProps) => null>(() => null);
  vi.doMock('./components/ManualCopy', () => ({ default: ManualCopySpy }));

  const { default: ShareBar } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the room code', () => {
        render(<ShareBar code="ABC234" />);

        expect(screen.getByText('ABC234')).toBeInstanceOf(HTMLElement);
        expect(screen.getByRole('status').textContent).toBe('');
        expect(ManualCopySpy).not.toHaveBeenCalled();
      });

      it('should offer to copy the invitation link of the room', () => {
        render(<ShareBar code="ABC234" />);

        expect(getInvitationLinkSpy).toHaveBeenCalledExactlyOnceWith('ABC234');
        expect(useCopySpy).toHaveBeenCalledExactlyOnceWith('the-link');
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            variant: 'secondary',
            onClick: copySpy,
            children: expect.anything() as unknown,
          },
          undefined,
        );
        expect(screen.getByText('ชวนเพื่อน')).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('link is copied', () => {
    describe('display', () => {
      it('should confirm and announce it', () => {
        useCopySpy.mockReturnValueOnce({ status: 'copied', copy: copySpy });

        render(<ShareBar code="ABC234" />);

        expect(screen.getByText('คัดลอกแล้ว')).toBeInstanceOf(HTMLElement);
        expect(screen.getByRole('status').textContent).toBe(
          'คัดลอกลิงก์แล้ว ส่งให้เพื่อนได้เลย',
        );
      });
    });
  });

  describe('copy failed', () => {
    describe('display', () => {
      it('should offer the link for manual copying', () => {
        useCopySpy.mockReturnValueOnce({ status: 'failed', copy: copySpy });

        render(<ShareBar code="ABC234" />);

        expect(ManualCopySpy).toHaveBeenCalledExactlyOnceWith(
          { link: 'the-link' },
          undefined,
        );
      });
    });
  });
});
