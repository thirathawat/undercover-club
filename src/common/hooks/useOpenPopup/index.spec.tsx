import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import PopupContext from 'common/contexts/PopupContext';
import type { PopupContextValue } from 'common/contexts/PopupContext/types';

describe('useOpenPopup()', async () => {
  const openPopupSpy = vi.fn<PopupContextValue['openPopup']>();
  const closePopupSpy = vi.fn<PopupContextValue['closePopup']>();

  const { default: useOpenPopup } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    return (
      <PopupContext
        value={{ openPopup: openPopupSpy, closePopup: closePopupSpy }}
      >
        {children}
      </PopupContext>
    );
  }

  describe('normal behavior', () => {
    it('should give the openPopup() of the provider without calling it', () => {
      const { result, rerender } = renderHook(() => useOpenPopup(), {
        wrapper: Provider,
      });
      rerender();

      expect(result.current).toBe(openPopupSpy);
      expect(openPopupSpy).not.toHaveBeenCalled();
    });
  });
});
