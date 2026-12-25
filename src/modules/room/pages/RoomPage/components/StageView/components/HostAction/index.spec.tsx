import { act, render, screen } from '@testing-library/react';
import type { MouseEvent } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import buildRoom from 'testUtils/buildRoom';
import type { HostActionProps } from './types';

describe('<HostAction />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_CLICK = {} as MouseEvent<HTMLButtonElement>;

  const onClickSpy = vi.fn();
  const sendCommandSpy = vi.fn();
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  const ButtonSpy = vi.fn((props: ButtonProps) => <>{props.children}</>);
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));

  const { default: HostAction } = await import('.');

  const defaultProps = {
    label: 'start',
    waitingText: 'waiting',
    onClick: onClickSpy,
  };

  const renderAction = (
    props: Partial<HostActionProps> = {},
    value: Partial<RoomContextValue> = {},
  ) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <HostAction {...defaultProps} {...props} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the host the action', () => {
        renderAction();

        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          {
            className: panel.action,
            disabled: false,
            onClick: onClickSpy,
            children: 'start',
          },
          undefined,
        );
        expect(screen.queryByText('waiting')).toBeNull();
      });
    });

    describe('event', () => {
      it('should call onClick() when click the button', () => {
        renderAction();

        act(() => ButtonSpy.mock.lastCall?.[0].onClick?.(MOCK_CLICK));

        expect(onClickSpy).toHaveBeenCalledExactlyOnceWith(MOCK_CLICK);
      });
    });
  });

  describe('nothing can be sent', () => {
    describe('display', () => {
      it('should disable the button', () => {
        renderAction({}, { isDisabled: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('action is blocked', () => {
    describe('display', () => {
      it('should disable the button', () => {
        renderAction({ isBlocked: true });

        expect(ButtonSpy.mock.lastCall?.[0].disabled).toBe(true);
      });
    });
  });

  describe('viewer is a guest', () => {
    describe('display', () => {
      it('should say what everyone waits for', () => {
        isViewerHostSpy.mockReturnValueOnce(false);

        renderAction();

        expect(screen.getByText('waiting')).toBeInstanceOf(HTMLElement);
        expect(ButtonSpy).not.toHaveBeenCalled();
      });
    });
  });
});
