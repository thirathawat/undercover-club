import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('useRemovePlayerDialog()', async () => {
  const onTargetGoneSpy = vi.fn();
  const openPopupSpy = vi.fn();
  const closePopupSpy = vi.fn();
  vi.doMock('common/hooks/useOpenPopup', () => ({
    default: () => openPopupSpy,
  }));
  vi.doMock('common/hooks/useClosePopup', () => ({
    default: () => closePopupSpy,
  }));

  const { default: useRemovePlayerDialog } = await import('.');

  describe('normal behavior', () => {
    it('should open the dialog by its key', () => {
      const { result } = renderHook(() => useRemovePlayerDialog());

      result.current.openRemovePlayerDialog({
        playerId: 'b',
        onTargetGone: onTargetGoneSpy,
      });

      expect(openPopupSpy).toHaveBeenCalledExactlyOnceWith({
        popupKey: 'room.remove-player-dialog',
        componentProps: { playerId: 'b', onTargetGone: onTargetGoneSpy },
      });
    });

    it('should close the dialog by its key', () => {
      const { result } = renderHook(() => useRemovePlayerDialog());

      result.current.closeRemovePlayerDialog();

      expect(closePopupSpy).toHaveBeenCalledExactlyOnceWith(
        'room.remove-player-dialog',
      );
    });

    it('should keep the function that closes across renders', () => {
      const { result, rerender } = renderHook(() => useRemovePlayerDialog());
      const { closeRemovePlayerDialog } = result.current;

      rerender();

      expect(result.current.closeRemovePlayerDialog).toBe(
        closeRemovePlayerDialog,
      );
    });
  });
});
