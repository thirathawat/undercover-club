import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarProps } from 'common/components/Avatar/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import type { HostActionProps } from 'modules/room/pages/RoomPage/components/StageView/components/HostAction/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';
import styles from './styles.module.css';

describe('<LobbyStage />', async () => {
  const MOCK_ROOM = buildRoom({
    players: [
      buildPlayer({ id: 'a', avatar: 1 }),
      buildPlayer({ id: 'b', avatar: 2 }),
      buildPlayer({ id: 'c', avatar: 3 }),
    ],
  });
  const MOCK_AWAY_ROOM = buildRoom({
    players: [
      buildPlayer({ id: 'a' }),
      buildPlayer({ id: 'b', connected: false }),
      buildPlayer({ id: 'c' }),
    ],
  });

  const sendCommandSpy = vi.fn();
  const getMinimumPlayersSpy = vi.fn().mockReturnValue(3);
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/getMinimumPlayers', () => ({
    default: getMinimumPlayersSpy,
  }));
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));
  const HostActionSpy = vi.fn<(props: HostActionProps) => null>(() => null);
  vi.doMock(
    'modules/room/pages/RoomPage/components/StageView/components/HostAction',
    () => ({ default: HostActionSpy }),
  );

  const { default: LobbyStage } = await import('.');

  const renderStage = (value: Partial<RoomContextValue> = {}) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <LobbyStage />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should let the host start with enough players', () => {
        renderStage();

        expect(
          screen
            .getByRole('heading', { name: 'พร้อมจับสายลับหรือยัง?' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('3 คนในห้อง · เกมนี้เริ่มได้ตั้งแต่ 3 คน'),
        ).toBeInstanceOf(HTMLElement);
        expect(HostActionSpy).toHaveBeenCalledExactlyOnceWith(
          {
            isBlocked: false,
            label: 'เริ่มเกม',
            waitingText: 'รอเจ้าของห้องเริ่มเกม',
            onClick: expect.any(Function),
          },
          undefined,
        );
        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(getMinimumPlayersSpy).toHaveBeenCalledExactlyOnceWith(
          MOCK_ROOM.settings,
        );
      });

      it('should show a picture for every player', () => {
        renderStage();

        expect(AvatarSpy).toHaveBeenCalledTimes(3);
        expect(AvatarSpy).toHaveBeenNthCalledWith(
          1,
          { className: styles.avatar, index: 1 },
          undefined,
        );
        expect(AvatarSpy).toHaveBeenNthCalledWith(
          2,
          { className: styles.avatar, index: 2 },
          undefined,
        );
        expect(AvatarSpy).toHaveBeenNthCalledWith(
          3,
          { className: styles.avatar, index: 3 },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should start the game', () => {
        renderStage();

        act(() => HostActionSpy.mock.lastCall?.[0].onClick());

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'startGame',
        });
      });
    });
  });

  describe('players are missing', () => {
    describe('display', () => {
      it('should say how many and block the start', () => {
        getMinimumPlayersSpy.mockReturnValueOnce(5);

        renderStage();

        expect(
          screen
            .getByRole('heading', { name: 'ชวนเพื่อนมาให้ครบวง' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('อีก 2 คนก็เริ่มได้ แชร์รหัสห้องให้เพื่อนเลย'),
        ).toBeInstanceOf(HTMLElement);
        expect(HostActionSpy.mock.lastCall?.[0].isBlocked).toBe(true);
      });
    });
  });

  describe.each`
    isHost   | text
    ${true}  | ${'รอเพื่อนที่หลุดกลับมา หรือไปหน้าผู้เล่นเพื่อนำออกก่อนเริ่ม'}
    ${false} | ${'รอเพื่อนที่หลุดกลับมา หรือให้เจ้าของห้องนำออกก่อนเริ่ม'}
  `('someone is disconnected and isHost = $isHost', ({ isHost, text }) => {
    describe('display', () => {
      it('should block the start and explain it', () => {
        isViewerHostSpy.mockReturnValueOnce(isHost);

        renderStage({ room: MOCK_AWAY_ROOM });

        expect(HostActionSpy.mock.lastCall?.[0].isBlocked).toBe(true);
        expect(screen.getByText(text)).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('players are missing and someone is disconnected', () => {
    describe('display', () => {
      it('should ask for players first', () => {
        getMinimumPlayersSpy.mockReturnValueOnce(5);

        renderStage({ room: MOCK_AWAY_ROOM });

        expect(screen.queryByText(/รอเพื่อนที่หลุดกลับมา/)).toBeNull();
      });
    });
  });
});
