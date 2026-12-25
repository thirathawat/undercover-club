import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { PopupRendererProps } from 'common/components/PopupRenderer/types';

describe('<RemovePlayerDialogController />', async () => {
  const RemovePlayerDialogSpy = vi.fn(() => null);
  const PopupRendererSpy = vi.fn<(props: PopupRendererProps<object>) => null>(
    () => null,
  );
  vi.doMock('modules/room/components/RemovePlayerDialog', () => ({
    default: RemovePlayerDialogSpy,
  }));
  vi.doMock('common/components/PopupRenderer', () => ({
    default: PopupRendererSpy,
  }));

  const { default: RemovePlayerDialogController } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render the dialog under its key', () => {
        render(<RemovePlayerDialogController />);

        expect(PopupRendererSpy).toHaveBeenCalledExactlyOnceWith(
          {
            popupKey: 'room.remove-player-dialog',
            Component: RemovePlayerDialogSpy,
          },
          undefined,
        );
      });
    });
  });
});
