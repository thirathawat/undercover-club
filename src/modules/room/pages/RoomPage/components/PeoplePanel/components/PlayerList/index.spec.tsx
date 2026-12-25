import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { RemovePlayerDialogProps } from 'modules/room/components/RemovePlayerDialog/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildRoom from 'testUtils/buildRoom';
import type { PlayerRowProps } from './components/PlayerRow/types';

describe('<PlayerList />', async () => {
  const MOCK_ROOM = buildRoom();

  const sendCommandSpy = vi.fn();
  const openRemovePlayerDialogSpy =
    vi.fn<(props: RemovePlayerDialogProps) => void>();
  const useRemovePlayerDialogSpy = vi
    .fn()
    .mockReturnValue({ openRemovePlayerDialog: openRemovePlayerDialogSpy });
  vi.doMock('modules/room/hooks/useRemovePlayerDialog', () => ({
    default: useRemovePlayerDialogSpy,
  }));
  const PlayerRowSpy = vi.fn<(props: PlayerRowProps) => null>(() => null);
  vi.doMock('./components/PlayerRow', () => ({ default: PlayerRowSpy }));

  const { default: PlayerList } = await import('.');

  const renderList = () =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
        }}
      >
        <PlayerList />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list and count everyone', () => {
        renderList();

        const onRemove = expect.any(Function) as unknown;
        const [first, second, third] = MOCK_ROOM.players;
        expect(screen.getByText('3 คน')).toBeInstanceOf(HTMLElement);
        expect(
          screen
            .getByRole('heading', { name: 'เพื่อนในวง' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(useRemovePlayerDialogSpy).toHaveBeenCalledExactlyOnceWith();
        expect(PlayerRowSpy).toHaveBeenCalledTimes(3);
        expect(PlayerRowSpy).toHaveBeenNthCalledWith(
          1,
          { player: first, onRemove },
          undefined,
        );
        expect(PlayerRowSpy).toHaveBeenNthCalledWith(
          2,
          { player: second, onRemove },
          undefined,
        );
        expect(PlayerRowSpy).toHaveBeenNthCalledWith(
          3,
          { player: third, onRemove },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should ask before removing a player', () => {
        renderList();

        act(() => PlayerRowSpy.mock.calls[1]?.[0].onRemove('b'));

        expect(openRemovePlayerDialogSpy).toHaveBeenCalledExactlyOnceWith({
          playerId: 'b',
          onTargetGone: expect.any(Function),
        });
      });
    });
  });

  describe('player to remove is gone', () => {
    describe('event', () => {
      it('should focus the title', () => {
        renderList();
        act(() => PlayerRowSpy.mock.calls[1]?.[0].onRemove('b'));

        act(() => openRemovePlayerDialogSpy.mock.lastCall?.[0].onTargetGone());

        expect(document.activeElement).toBe(
          screen.getByRole('heading', { name: 'เพื่อนในวง' }),
        );
      });
    });
  });
});
