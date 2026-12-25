import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Phase } from 'modules/connection/constants';
import type { ConfirmModalProps } from 'modules/room/components/ConfirmModal/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import type { RoomContextValue } from 'modules/room/contexts/RoomContext/types';
import buildPlayer from 'testUtils/buildPlayer';
import buildRoom from 'testUtils/buildRoom';

describe('<RemovePlayerDialog />', async () => {
  const MOCK_ROOM = buildRoom();
  const MOCK_TARGET = { player: buildPlayer({ id: 'b' }) };

  const onTargetGoneSpy = vi.fn();
  const sendCommandSpy = vi
    .fn<RoomContextValue['sendCommand']>()
    .mockResolvedValue(true);
  const closeRemovePlayerDialogSpy = vi.fn();
  const useRemovalTargetSpy = vi.fn().mockReturnValue(MOCK_TARGET);
  const ConfirmModalSpy = vi.fn<(props: ConfirmModalProps) => null>(() => null);
  vi.doMock('modules/room/hooks/useRemovePlayerDialog', () => ({
    default: () => ({ closeRemovePlayerDialog: closeRemovePlayerDialogSpy }),
  }));
  vi.doMock('./hooks/useRemovalTarget', () => ({
    default: useRemovalTargetSpy,
  }));
  vi.doMock('modules/room/components/ConfirmModal', () => ({
    default: ConfirmModalSpy,
  }));

  const { default: RemovePlayerDialog } = await import('.');

  const defaultProps = { playerId: 'b', onTargetGone: onTargetGoneSpy };

  const renderDialog = (value: Partial<RoomContextValue> = {}) =>
    render(
      <RoomContext
        value={{
          room: MOCK_ROOM,
          isDisabled: false,
          sendCommand: sendCommandSpy,
          ...value,
        }}
      >
        <RemovePlayerDialog {...defaultProps} />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask with the name of the player', () => {
        renderDialog();

        expect(useRemovalTargetSpy).toHaveBeenCalledExactlyOnceWith(
          defaultProps,
        );
        expect(ConfirmModalSpy).toHaveBeenCalledExactlyOnceWith(
          {
            title: 'นำ ชื่อ-b ออกจากห้อง?',
            description: 'เพื่อนต้องเข้าห้องใหม่หากต้องการกลับมาเล่น',
            cancelLabel: 'ยกเลิก',
            confirmLabel: 'นำออกจากห้อง',
            pendingTitle: 'กำลังนำ ชื่อ-b ออกจากห้อง…',
            pendingLabel: 'กำลังนำออก…',
            failureText: 'ยังยืนยันการนำออกไม่ได้ ปิดหน้าต่างเพื่อตรวจรายชื่อก่อนลองอีกครั้ง',
            isConfirmDisabled: false,
            onConfirm: expect.any(Function),
            onClose: closeRemovePlayerDialogSpy,
          },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should remove the player when the modal calls onConfirm()', async () => {
        renderDialog();
        expect(sendCommandSpy).not.toHaveBeenCalled();

        let isDone: boolean | undefined;
        await act(async () => {
          isDone = await ConfirmModalSpy.mock.lastCall?.[0].onConfirm();
        });

        expect(isDone).toBe(true);
        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'removePlayer',
          targetId: 'b',
        });
      });
    });
  });

  describe('game is running', () => {
    describe('display', () => {
      it('should warn that the player leaves the game', () => {
        renderDialog({
          room: buildRoom({ stage: { phase: Phase.Clue, speakerId: 'a' } }),
        });

        expect(ConfirmModalSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({
            description: 'เพื่อนจะออกจากเกมนี้ทันที คำใบ้เดิมยังอยู่ในสมุด',
          }),
          undefined,
        );
      });
    });
  });

  describe('server cannot take a request', () => {
    describe('display', () => {
      it('should block confirming', () => {
        renderDialog({ isDisabled: true });

        expect(ConfirmModalSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ isConfirmDisabled: true }),
          undefined,
        );
      });
    });
  });

  describe('player is gone', () => {
    describe('display', () => {
      it('should render nothing', () => {
        useRemovalTargetSpy.mockReturnValueOnce({ player: undefined });

        renderDialog();

        expect(ConfirmModalSpy).not.toHaveBeenCalled();
      });
    });
  });
});
