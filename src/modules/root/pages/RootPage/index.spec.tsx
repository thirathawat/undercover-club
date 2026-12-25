import { act, render, screen } from '@testing-library/react';
import { useEffect, type ReactNode, type RefObject } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { BannerProps } from 'common/components/Banner/types';
import { BannerTone } from 'common/components/Banner/constants';
import {
  PlaceKind,
  RefusalCode,
  RequestType,
} from 'modules/connection/constants';
import GameConnectionContext from 'modules/connection/contexts/GameConnectionContext';
import type { GameConnectionContextValue } from 'modules/connection/contexts/GameConnectionContext/types';
import type { GameState } from 'modules/connection/types';
import type { EntryPageProps } from 'modules/entry/pages/EntryPage/types';
import type { RoomPageProps } from 'modules/room/pages/RoomPage/types';
import buildRoom from 'testUtils/buildRoom';
import type { AppHeaderProps } from './components/AppHeader/types';
import type { ProblemBannerProps } from './components/ProblemBanner/types';
import type { UseProblemFocusParams } from './hooks/useProblemFocus/types';
import styles from './styles.module.css';

describe('<RootPage />', async () => {
  const MOCK_DOOR_STATE: GameState = {
    place: { at: PlaceKind.Door, isOnline: true },
    isBusy: false,
  };
  const MOCK_RETURNING_STATE: GameState = {
    place: { at: PlaceKind.Returning, isOnline: false },
    isBusy: false,
  };
  const MOCK_ROOM = buildRoom();
  const MOCK_ROOM_STATE: GameState = {
    place: { at: PlaceKind.Room, isOnline: true, room: MOCK_ROOM },
    isBusy: false,
  };

  const MOCK_PROBLEM = { code: RefusalCode.NameTaken };
  const MOCK_BANNER_REF: RefObject<HTMLDivElement | null> = { current: null };

  const sendSpy = vi.fn<GameConnectionContextValue['send']>();
  const dismissProblemSpy =
    vi.fn<GameConnectionContextValue['dismissProblem']>();
  const getStateSpy = vi.fn<GameConnectionContextValue['getState']>();
  const subscribeSpy = vi.fn<GameConnectionContextValue['subscribe']>();
  const useGameStateSpy = vi.fn<() => GameState>();
  const useHasPageChangedSpy = vi.fn<(page: string) => boolean>();
  const useProblemFocusSpy = vi.fn<
    (params: UseProblemFocusParams) => RefObject<HTMLDivElement | null>
  >(() => MOCK_BANNER_REF);
  const onRoomMountSpy = vi.fn();
  const onLeaveDialogMountSpy = vi.fn();
  const AppHeaderSpy = vi.fn<(props: AppHeaderProps) => ReactNode>(() => null);
  const BannerSpy = vi.fn<(props: BannerProps) => ReactNode>(() => null);
  const EntryPageSpy = vi.fn<(props: EntryPageProps) => ReactNode>(() => null);
  const ProblemBannerSpy = vi.fn<(props: ProblemBannerProps) => ReactNode>(
    () => null,
  );
  const ReturningPageSpy = vi.fn<() => ReactNode>(() => null);
  const RulesDialogControllerSpy = vi.fn<() => ReactNode>(() => null);
  const RoomPageSpy = vi.fn<(props: RoomPageProps) => ReactNode>(
    function RoomPageStub() {
      useEffect(() => {
        onRoomMountSpy();
      }, []);
      return null;
    },
  );
  const LeaveDialogControllerSpy = vi.fn<() => ReactNode>(
    function LeaveDialogControllerStub() {
      useEffect(() => {
        onLeaveDialogMountSpy();
      }, []);
      return null;
    },
  );

  vi.doMock('modules/connection/hooks/useGameState', () => ({
    default: useGameStateSpy,
  }));
  vi.doMock('./hooks/useHasPageChanged', () => ({
    default: useHasPageChangedSpy,
  }));
  vi.doMock('./hooks/useProblemFocus', () => ({
    default: useProblemFocusSpy,
  }));
  vi.doMock('common/components/Banner', () => ({ default: BannerSpy }));
  vi.doMock('./components/AppHeader', () => ({
    default: AppHeaderSpy,
  }));
  vi.doMock('./components/ProblemBanner', () => ({
    default: ProblemBannerSpy,
  }));
  vi.doMock('./components/ReturningPage', () => ({
    default: ReturningPageSpy,
  }));
  vi.doMock('modules/entry/pages/EntryPage', () => ({ default: EntryPageSpy }));
  vi.doMock('modules/room/pages/RoomPage', () => ({ default: RoomPageSpy }));
  vi.doMock('modules/room/components/LeaveDialogController', () => ({
    default: LeaveDialogControllerSpy,
  }));
  vi.doMock('modules/rules/components/RulesDialogController', () => ({
    default: RulesDialogControllerSpy,
  }));

  const { default: RootPage } = await import('.');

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

  const renderPage = () => render(<RootPage />, { wrapper: Provider });

  const progressText = () => screen.getByRole('status').textContent;

  beforeEach(() => {
    useGameStateSpy.mockReturnValue(MOCK_DOOR_STATE);
    useHasPageChangedSpy.mockReturnValue(false);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should link to the main content for keyboard users', () => {
        renderPage();

        expect(
          screen.getByRole('link', { name: 'ข้ามไปเนื้อหา' }).getAttribute('href'),
        ).toBe('#main-content');
        expect(screen.getByRole('main').id).toBe('main-content');
      });

      it('should render the entry page without moving focus', () => {
        renderPage();

        expect(useHasPageChangedSpy).toHaveBeenCalledExactlyOnceWith('door');
        expect(EntryPageSpy).toHaveBeenCalledExactlyOnceWith(
          {
            isOnline: true,
            isBusy: false,
            shouldFocusTitle: false,
            onEnter: sendSpy,
          },
          undefined,
        );
        expect(ReturningPageSpy).not.toHaveBeenCalled();
        expect(RoomPageSpy).not.toHaveBeenCalled();
      });

      it('should render the header for the place', () => {
        renderPage();

        expect(AppHeaderSpy).toHaveBeenCalledExactlyOnceWith(
          { place: MOCK_DOOR_STATE.place },
          undefined,
        );
      });

      it('should have the rules ready and no question about leaving', () => {
        renderPage();

        expect(RulesDialogControllerSpy).toHaveBeenCalledExactlyOnceWith(
          {},
          undefined,
        );
        expect(LeaveDialogControllerSpy).not.toHaveBeenCalled();
      });

      it('should report no progress, problem or lost connection', () => {
        renderPage();

        expect(progressText()).toBe('');
        expect(ProblemBannerSpy).not.toHaveBeenCalled();
        expect(BannerSpy).not.toHaveBeenCalled();
      });
    });

    describe('event', () => {
      it('should send the request when the entry page calls onEnter()', async () => {
        const request = {
          type: RequestType.Create,
          name: 'ต้น',
          avatar: 0,
          pin: '1234',
        } as const;
        renderPage();

        await act(async () => {
          await EntryPageSpy.mock.lastCall?.[0].onEnter(request);
        });

        expect(sendSpy).toHaveBeenCalledExactlyOnceWith(request);
      });
    });
  });

  describe('door is offline', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue({
        place: { at: PlaceKind.Door, isOnline: false },
        isBusy: false,
      });
    });

    describe('display', () => {
      it('should tell the entry page without showing the room notice', () => {
        renderPage();

        expect(EntryPageSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ isOnline: false }),
          undefined,
        );
        expect(BannerSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('request is running at the door', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue({ ...MOCK_DOOR_STATE, isBusy: true });
    });

    describe('display', () => {
      it('should leave the progress to the entry page', () => {
        renderPage();

        expect(EntryPageSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ isBusy: true }),
          undefined,
        );
        expect(progressText()).toBe('');
      });
    });
  });

  describe('player is returning to a seat', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue(MOCK_RETURNING_STATE);
    });

    describe('display', () => {
      it('should render only the returning page', () => {
        renderPage();

        expect(useHasPageChangedSpy).toHaveBeenCalledExactlyOnceWith(
          'returning',
        );
        expect(ReturningPageSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(EntryPageSpy).not.toHaveBeenCalled();
        expect(RoomPageSpy).not.toHaveBeenCalled();
        expect(LeaveDialogControllerSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('player is in a room', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue(MOCK_ROOM_STATE);
      useHasPageChangedSpy.mockReturnValue(true);
    });

    describe('display', () => {
      it('should render the room and move focus to its title', () => {
        renderPage();

        expect(useHasPageChangedSpy).toHaveBeenCalledExactlyOnceWith('ABC234');
        expect(RoomPageSpy).toHaveBeenCalledExactlyOnceWith(
          {
            room: MOCK_ROOM,
            isDisabled: false,
            shouldFocusTitle: true,
            onSend: sendSpy,
          },
          undefined,
        );
        expect(EntryPageSpy).not.toHaveBeenCalled();
        expect(ReturningPageSpy).not.toHaveBeenCalled();
      });

      it('should be ready to ask about leaving', () => {
        renderPage();

        expect(LeaveDialogControllerSpy).toHaveBeenCalledExactlyOnceWith(
          {},
          undefined,
        );
      });

      it('should remove the question about leaving with the seat', () => {
        const { rerender } = renderPage();
        useGameStateSpy.mockReturnValue(MOCK_DOOR_STATE);

        rerender(<RootPage />);
        useGameStateSpy.mockReturnValue(MOCK_ROOM_STATE);
        rerender(<RootPage />);

        expect(onLeaveDialogMountSpy).toHaveBeenCalledTimes(2);
        expect(onLeaveDialogMountSpy).toHaveBeenNthCalledWith(1);
        expect(onLeaveDialogMountSpy).toHaveBeenNthCalledWith(2);
      });
    });

    describe('event', () => {
      it('should send the request when the room calls onSend()', async () => {
        const request = {
          type: RequestType.StartGame,
          stageId: 'stage-1',
        } as const;
        renderPage();

        await act(async () => {
          await RoomPageSpy.mock.lastCall?.[0].onSend(request);
        });

        expect(sendSpy).toHaveBeenCalledExactlyOnceWith(request);
      });
    });
  });

  describe.each`
    change            | room                                                   | roomMounts | dialogMounts
    ${'nothing'}      | ${buildRoom()}                                         | ${1}       | ${1}
    ${'the room'}     | ${buildRoom({ code: 'XYZ789' })}                       | ${2}       | ${2}
    ${'the own seat'} | ${buildRoom({ self: { ...MOCK_ROOM.self, id: 'b' } })} | ${1}       | ${2}
  `('next room state changes $change', ({ room, roomMounts, dialogMounts }) => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue(MOCK_ROOM_STATE);
    });

    describe('display', () => {
      it('should remount only what belongs to what changed', () => {
        const { rerender } = renderPage();
        useGameStateSpy.mockReturnValue({
          place: { at: PlaceKind.Room, isOnline: true, room },
          isBusy: false,
        });

        rerender(<RootPage />);

        expect(onRoomMountSpy.mock.calls).toEqual(Array(roomMounts).fill([]));
        expect(onLeaveDialogMountSpy.mock.calls).toEqual(
          Array(dialogMounts).fill([]),
        );
      });
    });
  });

  describe('request is running in a room', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue({ ...MOCK_ROOM_STATE, isBusy: true });
    });

    describe('display', () => {
      it('should announce the update and disable the room', () => {
        renderPage();

        expect(progressText()).toBe('รอสักครู่ กำลังอัปเดตเกม…');
        expect(RoomPageSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ isDisabled: true }),
          undefined,
        );
      });
    });
  });

  describe('room is offline', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue({
        place: { at: PlaceKind.Room, isOnline: false, room: MOCK_ROOM },
        isBusy: false,
      });
    });

    describe('display', () => {
      it('should say that the connection is lost', () => {
        renderPage();

        expect(BannerSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.banner,
            tone: BannerTone.Notice,
            children: 'การเชื่อมต่อหลุด กำลังกลับเข้าห้องให้อัตโนมัติ… คำใบ้ที่พิมพ์ไว้ยังอยู่',
          },
          undefined,
        );
      });

      it('should keep the room on screen but disabled', () => {
        renderPage();

        expect(RoomPageSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ room: MOCK_ROOM, isDisabled: true }),
          undefined,
        );
      });
    });
  });

  describe('there is a problem', () => {
    beforeEach(() => {
      useGameStateSpy.mockReturnValue({
        ...MOCK_DOOR_STATE,
        problem: MOCK_PROBLEM,
      });
    });

    describe('display', () => {
      it('should explain the problem', () => {
        renderPage();

        expect(useProblemFocusSpy).toHaveBeenCalledExactlyOnceWith({
          problem: MOCK_PROBLEM,
          page: 'door',
        });
        expect(ProblemBannerSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: styles.banner,
            ref: MOCK_BANNER_REF,
            problem: MOCK_PROBLEM,
            onDismiss: dismissProblemSpy,
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should dismiss the problem when the banner calls onDismiss()', () => {
        renderPage();
        expect(dismissProblemSpy).not.toHaveBeenCalled();

        act(() => {
          ProblemBannerSpy.mock.lastCall?.[0].onDismiss();
        });

        expect(dismissProblemSpy).toHaveBeenCalledExactlyOnceWith();
      });
    });
  });
});
