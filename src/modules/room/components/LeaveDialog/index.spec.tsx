import { render } from '@testing-library/react';
import { LogOut } from 'lucide-react';
import type { ReactNode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ConfirmModalProps } from 'modules/room/components/ConfirmModal/types';
import type { UseLeaveDialogInfoReturn } from './hooks/useLeaveDialogInfo/types';

describe('<LeaveDialog />', async () => {
  const leaveRoomSpy = vi.fn<() => Promise<boolean>>();
  const closeLeaveDialogSpy = vi.fn();
  const useLeaveDialogInfoSpy = vi.fn<() => UseLeaveDialogInfoReturn>();
  const ConfirmModalSpy = vi.fn<(props: ConfirmModalProps) => ReactNode>(
    () => null,
  );
  vi.doMock('./hooks/useLeaveDialogInfo', () => ({
    default: useLeaveDialogInfoSpy,
  }));
  vi.doMock('./hooks/useLeaveRoom', () => ({
    default: () => ({ leaveRoom: leaveRoomSpy }),
  }));
  vi.doMock('modules/room/hooks/useLeaveDialog', () => ({
    default: () => ({ closeLeaveDialog: closeLeaveDialogSpy }),
  }));
  vi.doMock('modules/room/components/ConfirmModal', () => ({
    default: ConfirmModalSpy,
  }));

  const { default: LeaveDialog } = await import('.');

  beforeEach(() => {
    useLeaveDialogInfoSpy.mockReturnValue({ isConfirmDisabled: false });
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should ask with the texts about leaving', () => {
        render(<LeaveDialog />);

        expect(useLeaveDialogInfoSpy).toHaveBeenCalledExactlyOnceWith();
        expect(ConfirmModalSpy).toHaveBeenCalledExactlyOnceWith(
          {
            title: 'ออกจากวงนี้?',
            description:
              'ถ้าเกมเริ่มแล้ว คุณจะออกจากเกมทันทีและกลับมาเล่นรอบนี้ไม่ได้ ประวัติคำใบ้ของคุณยังอยู่ให้เพื่อนดู',
            cancelLabel: 'อยู่ต่อ',
            confirmLabel: 'ออกจากห้อง',
            confirmIcon: LogOut,
            pendingTitle: 'กำลังออกจากห้อง…',
            pendingLabel: 'กำลังออกจากห้อง…',
            failureText:
              'ยังยืนยันการออกจากห้องไม่ได้ ปิดหน้าต่างเพื่อตรวจสถานะห้องก่อนลองอีกครั้ง',
            isConfirmDisabled: false,
            onConfirm: leaveRoomSpy,
            onClose: closeLeaveDialogSpy,
          },
          undefined,
        );
        expect(leaveRoomSpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('confirming is disabled', () => {
    beforeEach(() => {
      useLeaveDialogInfoSpy.mockReturnValue({ isConfirmDisabled: true });
    });

    describe('display', () => {
      it('should block confirming', () => {
        render(<LeaveDialog />);

        expect(ConfirmModalSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ isConfirmDisabled: true }),
          undefined,
        );
      });
    });
  });
});
