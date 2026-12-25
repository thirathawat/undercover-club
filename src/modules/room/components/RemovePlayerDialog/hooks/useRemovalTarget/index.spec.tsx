import { renderHook } from '@testing-library/react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('useRemovalTarget()', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_PLAYER = buildPlayer({ id: 'b' });

  const onTargetGoneSpy = vi.fn();
  const closeRemovePlayerDialogSpy = vi.fn();
  const sendCommandSpy = vi.fn<RoomContextValue['sendCommand']>();
  const findPlayerSpy = vi.fn();
  const canRemovePlayerSpy = vi.fn();
  vi.doMock('modules/room/hooks/useRemovePlayerDialog', () => ({
    default: () => ({ closeRemovePlayerDialog: closeRemovePlayerDialogSpy }),
  }));
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  vi.doMock('modules/room/utils/canRemovePlayer', () => ({
    default: canRemovePlayerSpy,
  }));

  const { default: useRemovalTarget } = await import('.');

  function Provider({ children }: { children: ReactNode }) {
    return (
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        {children}
      </RoomContext>
    );
  }

  const renderTarget = () =>
    renderHook(
      () => useRemovalTarget({ playerId: 'b', onTargetGone: onTargetGoneSpy }),
      { wrapper: Provider },
    );

  beforeEach(() => {
    findPlayerSpy.mockReturnValue(MOCK_PLAYER);
    canRemovePlayerSpy.mockReturnValue(true);
  });

  describe('normal behavior', () => {
    it('should return the player', () => {
      const { result } = renderTarget();

      expect(result.current).toEqual({ player: MOCK_PLAYER });
      expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
        players: MOCK_ROOM.players,
        id: 'b',
      });
      expect(canRemovePlayerSpy).toHaveBeenCalledExactlyOnceWith({
        room: MOCK_ROOM,
        player: MOCK_PLAYER,
      });
      expect(closeRemovePlayerDialogSpy).not.toHaveBeenCalled();
      expect(onTargetGoneSpy).not.toHaveBeenCalled();
    });
  });

  describe('player left the room', () => {
    beforeEach(() => {
      findPlayerSpy.mockReturnValue(undefined);
    });

    it('should close the dialog, then report it', () => {
      const { result } = renderTarget();

      expect(result.current).toEqual({ player: undefined });
      expect(canRemovePlayerSpy).not.toHaveBeenCalled();
      expect(closeRemovePlayerDialogSpy).toHaveBeenCalledExactlyOnceWith();
      expect(onTargetGoneSpy).toHaveBeenCalledExactlyOnceWith();
      expect(closeRemovePlayerDialogSpy).toHaveBeenCalledBefore(
        onTargetGoneSpy,
      );
    });
  });

  describe('player can no longer be removed', () => {
    beforeEach(() => {
      canRemovePlayerSpy.mockReturnValue(false);
    });

    it('should close the dialog', () => {
      const { result } = renderTarget();

      expect(result.current).toEqual({ player: undefined });
      expect(closeRemovePlayerDialogSpy).toHaveBeenCalledExactlyOnceWith();
      expect(onTargetGoneSpy).toHaveBeenCalledExactlyOnceWith();
    });
  });
});
