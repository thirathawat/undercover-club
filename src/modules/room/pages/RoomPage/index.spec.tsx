import { act, render } from '@testing-library/react';
import { createRef, useEffect } from 'react';
import { describe, expect, it, vi } from 'vitest';
import {
  Phase,
  RequestType,
  SecretKind,
  Winner,
} from 'modules/connection/constants';
import type { Room } from 'modules/connection/types';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import buildRoom from 'testUtils/buildRoom';
import type { LobbySettingsLinkProps } from './components/LobbySettingsLink/types';
import type { RoomNavigationProps } from './components/RoomNavigation/types';
import type { SecretCardProps } from './components/SecretCard/types';
import type { ShareBarProps } from './components/ShareBar/types';
import { RoomView } from './constants';

describe('<RoomPage />', async () => {
  const MOCK_ROOM = buildRoom({
    stageId: 'stage-7',
    history: [buildHistoryEntry({ id: 1 }), buildHistoryEntry({ id: 2 })],
  });
  const MOCK_REVEAL_ROOM = buildRoom({
    stage: { phase: Phase.Reveal },
    self: { id: 'a', secret: { kind: SecretKind.Word, word: 'ชานม' } },
  });
  const MOCK_PAGE_REF = createRef<HTMLDivElement>();
  const MOCK_VIEWS_REF = createRef<HTMLDivElement>();

  const onSendSpy = vi.fn();
  const onSecretMountSpy = vi.fn();
  const onStageMountSpy = vi.fn();
  const readRoomContextSpy = vi.fn<(value: RoomContextValue) => void>();
  const usePageTitleFocusSpy = vi.fn().mockReturnValue(MOCK_PAGE_REF);
  const useViewFocusSpy = vi.fn().mockReturnValue(MOCK_VIEWS_REF);
  vi.doMock('common/hooks/usePageTitleFocus', () => ({
    default: usePageTitleFocusSpy,
  }));
  vi.doMock('./hooks/useViewFocus', () => ({
    default: useViewFocusSpy,
  }));
  const RemovePlayerDialogControllerSpy = vi.fn(() => null);
  vi.doMock('modules/room/components/RemovePlayerDialogController', () => ({
    default: RemovePlayerDialogControllerSpy,
  }));
  const HistoryPanelSpy = vi.fn(function HistoryPanelStub() {
    readRoomContextSpy(useRoomContext());
    return null;
  });
  vi.doMock('./components/HistoryPanel', () => ({
    default: HistoryPanelSpy,
  }));
  const LobbySettingsLinkSpy = vi.fn<(props: LobbySettingsLinkProps) => null>(
    () => null,
  );
  vi.doMock('./components/LobbySettingsLink', () => ({
    default: LobbySettingsLinkSpy,
  }));
  const PeoplePanelSpy = vi.fn(function PeoplePanelStub() {
    readRoomContextSpy(useRoomContext());
    return null;
  });
  vi.doMock('./components/PeoplePanel', () => ({
    default: PeoplePanelSpy,
  }));
  const RoomHeadingSpy = vi.fn(function RoomHeadingStub() {
    readRoomContextSpy(useRoomContext());
    return null;
  });
  vi.doMock('./components/RoomHeading', () => ({
    default: RoomHeadingSpy,
  }));
  const RoomNavigationSpy = vi.fn<(props: RoomNavigationProps) => null>(
    () => null,
  );
  vi.doMock('./components/RoomNavigation', () => ({
    default: RoomNavigationSpy,
  }));
  const SecretCardSpy = vi.fn<(props: SecretCardProps) => null>(
    function SecretCardStub() {
      useEffect(() => {
        onSecretMountSpy();
      }, []);
      return null;
    },
  );
  vi.doMock('./components/SecretCard', () => ({
    default: SecretCardSpy,
  }));
  const ShareBarSpy = vi.fn<(props: ShareBarProps) => null>(() => null);
  vi.doMock('./components/ShareBar', () => ({
    default: ShareBarSpy,
  }));
  const StageViewSpy = vi.fn(function StageViewStub() {
    readRoomContextSpy(useRoomContext());
    useEffect(() => {
      onStageMountSpy();
    }, []);
    return null;
  });
  vi.doMock('./components/StageView', () => ({
    default: StageViewSpy,
  }));

  const { default: RoomPage } = await import('.');

  const defaultProps = {
    room: MOCK_ROOM,
    isDisabled: false,
    shouldFocusTitle: false,
    onSend: onSendSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render every part', () => {
        render(<RoomPage {...defaultProps} />);

        expect(RoomHeadingSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(ShareBarSpy).toHaveBeenCalledExactlyOnceWith(
          { code: 'ABC234' },
          undefined,
        );
        expect(StageViewSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(HistoryPanelSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(PeoplePanelSpy).toHaveBeenCalledExactlyOnceWith({}, undefined);
        expect(RoomNavigationSpy).toHaveBeenCalledExactlyOnceWith(
          { view: 'play', clueCount: 2, onChange: expect.any(Function) },
          undefined,
        );
        expect(RemovePlayerDialogControllerSpy).toHaveBeenCalledExactlyOnceWith(
          {},
          undefined,
        );
      });

      it('should give the room to the parts that read it', () => {
        render(<RoomPage {...defaultProps} />);

        const value = {
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: expect.any(Function) as unknown,
        };
        expect(readRoomContextSpy).toHaveBeenCalledTimes(4);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(1, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(2, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(3, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(4, value);
      });

      it('should link to the settings in the lobby', () => {
        render(<RoomPage {...defaultProps} />);

        expect(LobbySettingsLinkSpy).toHaveBeenCalledExactlyOnceWith(
          { settings: MOCK_ROOM.settings, onClick: expect.any(Function) },
          undefined,
        );
      });

      it('should not show a secret before one is dealt', () => {
        render(<RoomPage {...defaultProps} />);

        expect(SecretCardSpy).not.toHaveBeenCalled();
      });

      it('should attach the focus refs to the page and its views', () => {
        render(<RoomPage {...defaultProps} />);

        expect(usePageTitleFocusSpy).toHaveBeenCalledExactlyOnceWith(false);
        expect(useViewFocusSpy).toHaveBeenCalledExactlyOnceWith({
          view: 'play',
          stageId: 'stage-7',
        });
        const views = MOCK_VIEWS_REF.current;
        expect(views?.dataset.view).toBe('play');
        expect(
          Array.from(views?.children ?? [], (view) =>
            view.getAttribute('data-panel'),
          ),
        ).toEqual(['play', 'history', 'people']);
        expect(Array.from(views?.children ?? [], ({ id }) => id)).toEqual([
          'play-view',
          'history-view',
          'people-view',
        ]);
        expect(MOCK_PAGE_REF.current?.contains(MOCK_VIEWS_REF.current)).toBe(
          true,
        );
      });
    });

    describe('event', () => {
      it('should send commands with the stage they were given on', () => {
        render(<RoomPage {...defaultProps} />);

        act(() =>
          readRoomContextSpy.mock.lastCall?.[0].sendCommand({
            type: RequestType.StartGame,
          }),
        );

        expect(onSendSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'startGame',
          stageId: 'stage-7',
        });
      });

      it('should open the view chosen in the navigation', () => {
        render(<RoomPage {...defaultProps} />);

        act(() =>
          RoomNavigationSpy.mock.lastCall?.[0].onChange(RoomView.History),
        );

        expect(RoomNavigationSpy).toHaveBeenCalledTimes(2);
        expect(RoomNavigationSpy).toHaveBeenNthCalledWith(
          2,
          { view: 'history', clueCount: 2, onChange: expect.any(Function) },
          undefined,
        );
        expect(useViewFocusSpy).toHaveBeenCalledTimes(2);
        expect(useViewFocusSpy).toHaveBeenNthCalledWith(2, {
          view: 'history',
          stageId: 'stage-7',
        });
        expect(MOCK_VIEWS_REF.current?.dataset.view).toBe('history');
      });

      it('should open the players from the settings link', () => {
        render(<RoomPage {...defaultProps} />);

        act(() => LobbySettingsLinkSpy.mock.lastCall?.[0].onClick());

        expect(RoomNavigationSpy).toHaveBeenCalledTimes(2);
        expect(RoomNavigationSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ view: 'people' }),
          undefined,
        );
      });
    });
  });

  describe('title should take the focus', () => {
    describe('display', () => {
      it('should pass that on', () => {
        render(<RoomPage {...defaultProps} shouldFocusTitle />);

        expect(usePageTitleFocusSpy).toHaveBeenCalledExactlyOnceWith(true);
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should tell the parts', () => {
        render(<RoomPage {...defaultProps} isDisabled />);

        const value = expect.objectContaining({ isDisabled: true }) as unknown;
        expect(readRoomContextSpy).toHaveBeenCalledTimes(4);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(1, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(2, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(3, value);
        expect(readRoomContextSpy).toHaveBeenNthCalledWith(4, value);
      });
    });
  });

  describe('secret is dealt', () => {
    describe.each`
      whiteGuys | isNeutral
      ${0}      | ${false}
      ${1}      | ${true}
    `('with $whiteGuys White Guy', ({ whiteGuys, isNeutral }) => {
      const { settings, self } = MOCK_REVEAL_ROOM;
      const room = {
        ...MOCK_REVEAL_ROOM,
        settings: { ...settings, whiteGuys },
      };

      describe('display', () => {
        it(`should show the card with isNeutral ${isNeutral}`, () => {
          render(<RoomPage {...defaultProps} room={room} />);

          expect(SecretCardSpy).toHaveBeenCalledExactlyOnceWith(
            { secret: self.secret, isNeutral },
            undefined,
          );
          expect(LobbySettingsLinkSpy).not.toHaveBeenCalled();
        });
      });
    });

    describe('another view is opened', () => {
      describe('event', () => {
        it('should drop the card', () => {
          render(<RoomPage {...defaultProps} room={MOCK_REVEAL_ROOM} />);
          SecretCardSpy.mockClear();

          act(() =>
            RoomNavigationSpy.mock.lastCall?.[0].onChange(RoomView.People),
          );

          expect(SecretCardSpy).not.toHaveBeenCalled();
        });
      });
    });
  });

  describe('room is updated', () => {
    describe.each`
      change              | stageId      | mountCount
      ${'the same stage'} | ${'stage-1'} | ${1}
      ${'the next stage'} | ${'stage-2'} | ${2}
    `('on $change', ({ stageId, mountCount }) => {
      describe('display', () => {
        it(`should have started the secret and the stage ${mountCount} time(s)`, () => {
          const room = { ...MOCK_REVEAL_ROOM, stageId: 'stage-1' };
          const { rerender } = render(
            <RoomPage {...defaultProps} room={room} />,
          );

          rerender(<RoomPage {...defaultProps} room={{ ...room, stageId }} />);

          expect(onSecretMountSpy).toHaveBeenCalledTimes(mountCount);
          expect(onSecretMountSpy).toHaveBeenNthCalledWith(mountCount);
          expect(onStageMountSpy).toHaveBeenCalledTimes(mountCount);
          expect(onStageMountSpy).toHaveBeenNthCalledWith(mountCount);
        });
      });
    });
  });

  describe('game is over', () => {
    describe('display', () => {
      it('should not show the secret card', () => {
        const room: Room = {
          ...MOCK_REVEAL_ROOM,
          stage: {
            phase: Phase.Finished,
            winner: Winner.Civilian,
            words: { civilian: 'ชานม', undercover: 'กาแฟ' },
            lastVote: null,
          },
        };
        render(<RoomPage {...defaultProps} room={room} />);

        expect(SecretCardSpy).not.toHaveBeenCalled();
      });
    });
  });
});
