import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('useLeaveDialog()', async () => {
  const openPopupSpy = vi.fn();
  const closePopupSpy = vi.fn();
  vi.doMock('common/hooks/useOpenPopup', () => ({
    default: () => openPopupSpy,
  }));
  vi.doMock('common/hooks/useClosePopup', () => ({
    default: () => closePopupSpy,
  }));

  const { default: useLeaveDialog } = await import('.');

  describe('normal behavior', () => {
    it('should open the dialog by its key', () => {
      const { result } = renderHook(() => useLeaveDialog());

      result.current.openLeaveDialog();

      expect(openPopupSpy).toHaveBeenCalledExactlyOnceWith({
        popupKey: 'room.leave-dialog',
        componentProps: {},
      });
    });

    it('should close the dialog by its key', () => {
      const { result } = renderHook(() => useLeaveDialog());

      result.current.closeLeaveDialog();

      expect(closePopupSpy).toHaveBeenCalledExactlyOnceWith(
        'room.leave-dialog',
      );
    });
  });
});
