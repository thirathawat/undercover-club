import { renderHook } from '@testing-library/react';
import { useContext, type ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';

describe('<PopupContext />', async () => {
  const MOCK_VALUE = { openPopup: vi.fn(), closePopup: vi.fn() };

  const { default: PopupContext, usePopupContext } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    return <PopupContext value={MOCK_VALUE}>{children}</PopupContext>;
  }

  describe('context', () => {
    it('should have no default value', () => {
      const { result } = renderHook(() => useContext(PopupContext));

      expect(result.current).toBeUndefined();
    });
  });

  describe('hook', () => {
    describe('provider is above', () => {
      it('should return the value of the provider', () => {
        const { result } = renderHook(() => usePopupContext(), {
          wrapper: Provider,
        });

        expect(result.current).toBe(MOCK_VALUE);
      });
    });

    describe('provider is missing', () => {
      it('should throw', () => {
        vi.spyOn(console, 'error').mockImplementation(() => {});

        expect(() => renderHook(() => usePopupContext())).toThrow(
          'popups need a PopupProvider above them',
        );
      });
    });
  });
});
