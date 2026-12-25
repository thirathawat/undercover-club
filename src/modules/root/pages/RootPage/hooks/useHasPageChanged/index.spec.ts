import { renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';

describe('useHasPageChanged()', async () => {
  const { default: useHasPageChanged } = await import('.');

  const renderPage = () =>
    renderHook(({ page }) => useHasPageChanged(page), {
      initialProps: { page: 'door' },
    });

  describe('page is the first one', () => {
    it('should return false', () => {
      const { result, rerender } = renderPage();
      expect(result.current).toBe(false);

      rerender({ page: 'door' });

      expect(result.current).toBe(false);
    });
  });

  describe('page has changed', () => {
    it('should return true', () => {
      const { result, rerender } = renderPage();

      rerender({ page: 'ABC234' });

      expect(result.current).toBe(true);
    });

    it('should stay true back on the first page', () => {
      const { result, rerender } = renderPage();
      rerender({ page: 'ABC234' });

      rerender({ page: 'door' });

      expect(result.current).toBe(true);
    });
  });
});
