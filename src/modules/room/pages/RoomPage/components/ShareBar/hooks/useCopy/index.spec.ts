import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import useCopy from '.';

describe('useCopy()', () => {
  const writeTextSpy = vi.fn();

  beforeEach(() => {
    vi.useFakeTimers();
    vi.stubGlobal('navigator', { clipboard: { writeText: writeTextSpy } });
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  describe('clipboard is available', () => {
    it('should copy the text and say so for two seconds', async () => {
      writeTextSpy.mockResolvedValueOnce(undefined);
      const { result } = renderHook(() => useCopy('link'));
      expect(result.current.status).toBe('idle');

      await act(() => result.current.copy());
      expect(writeTextSpy).toHaveBeenCalledExactlyOnceWith('link');
      expect(result.current.status).toBe('copied');

      act(() => vi.advanceTimersByTime(1_999));
      expect(result.current.status).toBe('copied');

      act(() => vi.advanceTimersByTime(1));
      expect(result.current.status).toBe('idle');
    });
  });

  describe('copy is running', () => {
    it('should not copy again', async () => {
      writeTextSpy.mockReturnValueOnce(new Promise(() => {}));
      const { result } = renderHook(() => useCopy('link'));

      act(() => void result.current.copy());
      expect(result.current.status).toBe('copying');
      await act(() => result.current.copy());

      expect(writeTextSpy).toHaveBeenCalledExactlyOnceWith('link');
    });
  });

  describe('browser refuses', () => {
    it('should report the failure', async () => {
      writeTextSpy.mockRejectedValueOnce(new Error('denied'));
      const { result } = renderHook(() => useCopy('link'));

      await act(() => result.current.copy());

      expect(result.current.status).toBe('failed');
    });
  });

  describe('page is not secure', () => {
    it('should report the failure without a clipboard', async () => {
      vi.stubGlobal('navigator', {});
      const { result } = renderHook(() => useCopy('link'));

      await act(() => result.current.copy());

      expect(result.current.status).toBe('failed');
    });
  });
});
