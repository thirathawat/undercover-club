import { act, fireEvent, renderHook } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import useReveal from '.';

describe('useReveal()', () => {
  describe('normal behavior', () => {
    it('should start concealed and toggle', () => {
      const { result } = renderHook(() => useReveal());
      expect(result.current.isRevealed).toBe(false);

      act(() => result.current.toggle());
      expect(result.current.isRevealed).toBe(true);

      act(() => result.current.toggle());
      expect(result.current.isRevealed).toBe(false);
    });
  });

  describe('player looks away', () => {
    it('should conceal when the window loses focus', () => {
      const { result } = renderHook(() => useReveal());
      act(() => result.current.toggle());

      fireEvent.blur(window);

      expect(result.current.isRevealed).toBe(false);
    });

    it('should conceal when the tab is hidden', () => {
      const { result } = renderHook(() => useReveal());
      act(() => result.current.toggle());

      fireEvent(document, new Event('visibilitychange'));

      expect(result.current.isRevealed).toBe(false);
    });
  });
});
