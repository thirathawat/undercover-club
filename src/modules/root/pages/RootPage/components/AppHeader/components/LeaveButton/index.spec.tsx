import { act, render } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { IconButtonProps } from 'common/components/IconButton/types';

describe('<LeaveButton />', async () => {
  // NOTE: The click handler takes no event here, so a spec can call it bare.
  type IconButtonSpyProps = Omit<IconButtonProps, 'onClick'> & {
    onClick?: () => void;
  };

  const openLeaveDialogSpy = vi.fn();
  const IconButtonSpy = vi.fn<(props: IconButtonSpyProps) => ReactNode>(
    () => null,
  );

  vi.doMock('modules/room/hooks/useLeaveDialog', () => ({
    default: () => ({ openLeaveDialog: openLeaveDialogSpy }),
  }));
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: LeaveButton } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show an icon button named for leaving', () => {
        render(<LeaveButton />);

        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            'aria-label': 'ออกจากห้อง',
            onClick: openLeaveDialogSpy,
            children: expect.anything(),
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should ask about leaving when the button calls onClick()', () => {
        render(<LeaveButton />);
        expect(openLeaveDialogSpy).not.toHaveBeenCalled();

        act(() => {
          IconButtonSpy.mock.lastCall?.[0].onClick?.();
        });

        expect(openLeaveDialogSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
