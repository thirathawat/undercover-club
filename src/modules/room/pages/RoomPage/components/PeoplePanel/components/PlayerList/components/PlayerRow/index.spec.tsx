import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarProps } from 'common/components/Avatar/types';
import type { IconButtonProps } from 'common/components/IconButton/types';
import { Phase } from 'modules/connection/constants';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';
import type { PlayerRowProps } from './types';
import styles from './styles.module.css';

describe('<PlayerRow />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_PLAYER = buildPlayer({ id: 'b' });

  const onRemoveSpy = vi.fn();
  const sendCommandSpy = vi.fn();
  const canRemovePlayerSpy = vi.fn().mockReturnValue(false);
  const getPlayerStatusSpy = vi.fn().mockReturnValue('status');
  vi.doMock('modules/room/utils/canRemovePlayer', () => ({
    default: canRemovePlayerSpy,
  }));
  vi.doMock('./utils/getPlayerStatus', () => ({ default: getPlayerStatusSpy }));
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));
  const IconButtonSpy = vi.fn<
    (props: IconButtonProps & { onClick: () => void }) => null
  >(() => null);
  vi.doMock('common/components/IconButton', () => ({ default: IconButtonSpy }));

  const { default: PlayerRow } = await import('.');

  const defaultProps = { player: MOCK_PLAYER, onRemove: onRemoveSpy };

  const renderRow = (
    props: PlayerRowProps = defaultProps,
    isDisabled = false,
    room = MOCK_ROOM,
  ) =>
    render(
      <RoomContext value={{ room, isDisabled, sendCommand: sendCommandSpy }}>
        <PlayerRow {...props} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the avatar, name and status only', () => {
        renderRow();

        const params = { room: MOCK_ROOM, player: MOCK_PLAYER };
        expect(screen.getByText('ชื่อ-b').textContent).toBe('ชื่อ-b');
        expect(screen.getByText('status').dataset.speaking).toBe('false');
        expect(screen.queryByRole('img')).toBeNull();
        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { className: styles.avatar, index: MOCK_PLAYER.avatar },
          undefined,
        );
        expect(IconButtonSpy).not.toHaveBeenCalled();
        expect(getPlayerStatusSpy).toHaveBeenCalledExactlyOnceWith(params);
        expect(canRemovePlayerSpy).toHaveBeenCalledExactlyOnceWith(params);
      });
    });
  });

  describe.each([true, false])(
    'player is speaking, connected: %s',
    (connected) => {
      describe('display', () => {
        it('should highlight the status', () => {
          const stage = { phase: Phase.Clue, speakerId: 'b' } as const;
          const player = buildPlayer({ id: 'b', connected });

          renderRow({ ...defaultProps, player }, false, buildRoom({ stage }));

          expect(screen.getByText('status').dataset.speaking).toBe('true');
        });
      });
    },
  );

  describe('viewer is the host', () => {
    describe('display', () => {
      it('should mark their own row and the host', () => {
        renderRow({ ...defaultProps, player: buildPlayer({ id: 'a' }) });

        expect(screen.getByText('คุณ')).toBeInstanceOf(HTMLElement);
        expect(screen.getByRole('img', { name: 'เจ้าของห้อง' })).toBeInstanceOf(
          Element,
        );
      });
    });
  });

  describe('player can be removed', () => {
    describe('display', () => {
      it('should offer a button that names them', () => {
        canRemovePlayerSpy.mockReturnValueOnce(true);

        renderRow();

        expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.remove,
            'aria-label': 'นำ ชื่อ-b ออก',
            disabled: false,
            onClick: expect.any(Function),
            children: expect.anything() as unknown,
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should call onRemove() with the ID when clicked', () => {
        canRemovePlayerSpy.mockReturnValueOnce(true);
        renderRow();

        act(() => IconButtonSpy.mock.lastCall?.[0].onClick());

        expect(onRemoveSpy).toHaveBeenCalledExactlyOnceWith('b');
      });
    });

    describe('nothing can be sent', () => {
      describe('display', () => {
        it('should disable the button', () => {
          canRemovePlayerSpy.mockReturnValueOnce(true);

          renderRow(defaultProps, true);

          expect(IconButtonSpy).toHaveBeenCalledExactlyOnceWith(
            expect.objectContaining({ disabled: true }),
            undefined,
          );
        });
      });
    });
  });
});
