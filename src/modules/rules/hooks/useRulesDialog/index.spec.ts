import { renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('useRulesDialog()', async () => {
  const openPopupSpy = vi.fn();
  const closePopupSpy = vi.fn();

  vi.doMock('common/hooks/useOpenPopup', () => ({
    default: () => openPopupSpy,
  }));
  vi.doMock('common/hooks/useClosePopup', () => ({
    default: () => closePopupSpy,
  }));

  const { default: useRulesDialog } = await import('.');

  describe('normal behavior', () => {
    it('should open the popup of the rules', () => {
      const { result } = renderHook(() => useRulesDialog());

      result.current.openRulesDialog();

      expect(openPopupSpy).toHaveBeenCalledExactlyOnceWith({
        popupKey: 'rules.rules-dialog',
        componentProps: {},
      });
      expect(closePopupSpy).not.toHaveBeenCalled();
    });

    it('should close the popup of the rules', () => {
      const { result } = renderHook(() => useRulesDialog());

      result.current.closeRulesDialog();

      expect(closePopupSpy).toHaveBeenCalledExactlyOnceWith(
        'rules.rules-dialog',
      );
      expect(openPopupSpy).not.toHaveBeenCalled();
    });
  });
});
