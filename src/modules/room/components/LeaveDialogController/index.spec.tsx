import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PopupRendererProps } from 'common/components/PopupRenderer/types';

describe('<LeaveDialogController />', async () => {
  const LeaveDialogSpy = vi.fn(() => null);
  const PopupRendererSpy = vi.fn<(props: PopupRendererProps<object>) => null>(
    () => null,
  );
  vi.doMock('modules/room/components/LeaveDialog', () => ({
    default: LeaveDialogSpy,
  }));
  vi.doMock('common/components/PopupRenderer', () => ({
    default: PopupRendererSpy,
  }));

  const { default: LeaveDialogController } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render the dialog under its key', () => {
        render(<LeaveDialogController />);

        expect(PopupRendererSpy).toHaveBeenCalledExactlyOnceWith(
          { popupKey: 'room.leave-dialog', Component: LeaveDialogSpy },
          undefined,
        );
      });
    });
  });
});
