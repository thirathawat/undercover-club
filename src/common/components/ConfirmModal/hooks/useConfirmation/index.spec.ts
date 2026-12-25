import { act, renderHook } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('useConfirmation()', async () => {
  const onCloseSpy = vi.fn();

  const { default: useConfirmation } = await import('.');

  function renderConfirmation(onConfirm: () => Promise<boolean>) {
    return renderHook(() =>
      useConfirmation({ onConfirm, onClose: onCloseSpy }),
    );
  }

  describe('normal behavior', () => {
    it('should be asking', () => {
      const onConfirmSpy = vi.fn<() => Promise<boolean>>();

      const { result } = renderConfirmation(onConfirmSpy);

      expect(result.current.isPending).toBe(false);
      expect(result.current.hasFailed).toBe(false);
      expect(onConfirmSpy).not.toHaveBeenCalled();
      expect(onCloseSpy).not.toHaveBeenCalled();
    });
  });

  describe('action is running', () => {
    it('should be pending and leave the dialog open', () => {
      const onConfirmSpy = vi.fn(() => new Promise<boolean>(() => {}));
      const { result } = renderConfirmation(onConfirmSpy);

      act(() => {
        void result.current.confirm();
      });

      expect(onConfirmSpy).toHaveBeenCalledExactlyOnceWith();
      expect(result.current.isPending).toBe(true);
      expect(result.current.hasFailed).toBe(false);
      expect(onCloseSpy).not.toHaveBeenCalled();
    });
  });

  describe('action succeeds', () => {
    it('should close the dialog', async () => {
      const { result } = renderConfirmation(() => Promise.resolve(true));

      await act(() => result.current.confirm());

      expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
      expect(result.current.hasFailed).toBe(false);
    });
  });

  describe('action is refused', () => {
    it('should report the failure and leave the dialog open', async () => {
      const { result } = renderConfirmation(() => Promise.resolve(false));

      await act(() => result.current.confirm());

      expect(result.current.hasFailed).toBe(true);
      expect(result.current.isPending).toBe(false);
      expect(onCloseSpy).not.toHaveBeenCalled();
    });
  });

  describe('action is retried after a refusal', () => {
    it('should forget the failure while pending', async () => {
      const onConfirmSpy = vi
        .fn<() => Promise<boolean>>()
        .mockResolvedValueOnce(false)
        .mockReturnValueOnce(new Promise<boolean>(() => {}));
      const { result } = renderConfirmation(onConfirmSpy);
      await act(() => result.current.confirm());

      act(() => {
        void result.current.confirm();
      });

      expect(result.current.isPending).toBe(true);
      expect(result.current.hasFailed).toBe(false);
      expect(onConfirmSpy).toHaveBeenCalledTimes(2);
      expect(onConfirmSpy).toHaveBeenNthCalledWith(1);
      expect(onConfirmSpy).toHaveBeenNthCalledWith(2);
    });
  });

  describe('retry succeeds after a refusal', () => {
    it('should close the dialog', async () => {
      const onConfirmSpy = vi
        .fn<() => Promise<boolean>>()
        .mockResolvedValueOnce(false)
        .mockResolvedValueOnce(true);
      const { result } = renderConfirmation(onConfirmSpy);
      await act(() => result.current.confirm());
      expect(onCloseSpy).not.toHaveBeenCalled();

      await act(() => result.current.confirm());

      expect(onCloseSpy).toHaveBeenCalledExactlyOnceWith();
      expect(result.current.hasFailed).toBe(false);
    });
  });
});
