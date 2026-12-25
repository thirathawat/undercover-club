import { act, renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaceKind } from 'modules/connection/constants';
import GameConnectionContext from 'modules/connection/contexts/GameConnectionContext';
import type { GameConnectionContextValue } from 'modules/connection/contexts/GameConnectionContext/types';
import type { GameState } from 'modules/connection/types';
import buildRoom from 'testUtils/buildRoom';

describe('useGameState()', async () => {
  const MOCK_AT_DOOR: GameState = {
    place: { at: PlaceKind.Door, isOnline: true },
    isBusy: false,
  };
  const MOCK_IN_ROOM: GameState = {
    place: { at: PlaceKind.Room, isOnline: true, room: buildRoom() },
    isBusy: false,
  };

  const listeners = new Set<() => void>();
  const unsubscribeSpy = vi.fn<() => void>();
  const getStateSpy = vi.fn<GameConnectionContextValue['getState']>();
  const subscribeSpy = vi.fn<GameConnectionContextValue['subscribe']>();
  const sendSpy = vi.fn<GameConnectionContextValue['send']>();
  const dismissProblemSpy =
    vi.fn<GameConnectionContextValue['dismissProblem']>();

  const { default: useGameState } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    return (
      <GameConnectionContext
        value={{
          getState: getStateSpy,
          subscribe: subscribeSpy,
          send: sendSpy,
          dismissProblem: dismissProblemSpy,
        }}
      >
        {children}
      </GameConnectionContext>
    );
  }

  const renderGameState = () =>
    renderHook(() => useGameState(), { wrapper: Provider });

  beforeEach(() => {
    listeners.clear();
    getStateSpy.mockReturnValue(MOCK_AT_DOOR);
    subscribeSpy.mockImplementation((listener) => {
      listeners.add(listener);
      return unsubscribeSpy;
    });
  });

  describe('normal behavior', () => {
    it('should return the state of the connection', () => {
      const { result } = renderGameState();

      expect(result.current).toBe(MOCK_AT_DOOR);
      expect(subscribeSpy).toHaveBeenCalledExactlyOnceWith(
        expect.any(Function),
      );
      expect(sendSpy).not.toHaveBeenCalled();
    });
  });

  describe('the connection changes', () => {
    it('should return the new state', () => {
      const { result } = renderGameState();

      getStateSpy.mockReturnValue(MOCK_IN_ROOM);
      act(() => listeners.forEach((listener) => listener()));

      expect(result.current).toBe(MOCK_IN_ROOM);
    });
  });

  describe('the screen goes away', () => {
    it('should stop listening', () => {
      const { unmount } = renderGameState();
      expect(unsubscribeSpy).not.toHaveBeenCalled();

      unmount();

      expect(unsubscribeSpy).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
