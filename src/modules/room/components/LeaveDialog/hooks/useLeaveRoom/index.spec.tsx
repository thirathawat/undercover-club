import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { describe, expect, it, vi } from 'vitest';
import GameConnectionContext from 'modules/connection/contexts/GameConnectionContext';
import type { GameConnectionContextValue } from 'modules/connection/contexts/GameConnectionContext/types';

describe('useLeaveRoom()', async () => {
  const sendSpy = vi.fn<GameConnectionContextValue['send']>();

  const { default: useLeaveRoom } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    const connection = {
      getState: vi.fn<GameConnectionContextValue['getState']>(),
      subscribe: vi.fn<GameConnectionContextValue['subscribe']>(),
      send: sendSpy,
      dismissProblem: vi.fn<GameConnectionContextValue['dismissProblem']>(),
    };

    return (
      <GameConnectionContext value={connection}>
        {children}
      </GameConnectionContext>
    );
  }

  describe('normal behavior', () => {
    it('should not send anything before leaveRoom()', () => {
      renderHook(() => useLeaveRoom(), { wrapper: Provider });

      expect(sendSpy).not.toHaveBeenCalled();
    });

    it('should send the leave request and return its outcome on leaveRoom()', async () => {
      sendSpy.mockResolvedValue(true);
      const { result } = renderHook(() => useLeaveRoom(), {
        wrapper: Provider,
      });

      await expect(result.current.leaveRoom()).resolves.toBe(true);

      expect(sendSpy).toHaveBeenCalledExactlyOnceWith({ type: 'leave' });
    });
  });
});
