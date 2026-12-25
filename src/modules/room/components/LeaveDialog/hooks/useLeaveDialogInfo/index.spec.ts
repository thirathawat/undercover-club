import { renderHook } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { PlaceKind } from 'modules/connection/constants';
import type { GameState } from 'modules/connection/types';
import buildRoom from 'testUtils/buildRoom';

describe('useLeaveDialogInfo()', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_STATE: GameState = {
    place: { at: PlaceKind.Room, isOnline: true, room: MOCK_ROOM },
    isBusy: false,
  };
  const MOCK_BUSY_STATE: GameState = { ...MOCK_STATE, isBusy: true };
  const MOCK_OFFLINE_STATE: GameState = {
    place: { at: PlaceKind.Room, isOnline: false, room: MOCK_ROOM },
    isBusy: false,
  };

  const useGameStateSpy = vi.fn<() => GameState>();
  vi.doMock('modules/connection/hooks/useGameState', () => ({
    default: useGameStateSpy,
  }));

  const { default: useLeaveDialogInfo } = await import('.');

  beforeEach(() => {
    useGameStateSpy.mockReturnValue(MOCK_STATE);
  });

  describe('normal behavior', () => {
    it('should allow confirming', () => {
      const { result } = renderHook(() => useLeaveDialogInfo());

      expect(result.current).toEqual({ isConfirmDisabled: false });
      expect(useGameStateSpy).toHaveBeenCalledExactlyOnceWith();
    });
  });

  describe.each`
    condition                       | state
    ${'a request is running'}       | ${MOCK_BUSY_STATE}
    ${'the server is out of reach'} | ${MOCK_OFFLINE_STATE}
  `('$condition', ({ state }) => {
    it('should block confirming', () => {
      useGameStateSpy.mockReturnValue(state);

      const { result } = renderHook(() => useLeaveDialogInfo());

      expect(result.current).toEqual({ isConfirmDisabled: true });
    });
  });
});
