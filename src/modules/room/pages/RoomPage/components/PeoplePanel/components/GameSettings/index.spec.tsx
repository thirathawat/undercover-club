import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { Category } from 'modules/connection/constants';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildRoom from 'testUtils/buildRoom';
import type { CategoryPickerProps } from './components/CategoryPicker/types';
import type { SettingRowProps } from './components/SettingRow/types';
import type { UndercoverStepperProps } from './components/UndercoverStepper/types';
import type { WhiteGuyToggleProps } from './components/WhiteGuyToggle/types';

describe('<GameSettings />', async () => {
  const MOCK_SETTINGS = {
    category: Category.Food,
    undercovers: 2,
    whiteGuys: 0,
  };
  const MOCK_ROOM = buildRoom({ settings: MOCK_SETTINGS });

  const sendCommandSpy = vi.fn();
  const isViewerHostSpy = vi.fn().mockReturnValue(true);
  const getMinimumPlayersSpy = vi.fn().mockReturnValue(5);
  vi.doMock('modules/room/utils/isViewerHost', () => ({
    default: isViewerHostSpy,
  }));
  vi.doMock('modules/room/utils/getMinimumPlayers', () => ({
    default: getMinimumPlayersSpy,
  }));
  const CategoryPickerSpy = vi.fn<(props: CategoryPickerProps) => null>(
    () => null,
  );
  vi.doMock('./components/CategoryPicker', () => ({
    default: CategoryPickerSpy,
  }));
  const SettingRowSpy = vi.fn((props: SettingRowProps) => (
    <>{props.children}</>
  ));
  vi.doMock('./components/SettingRow', () => ({ default: SettingRowSpy }));
  const UndercoverStepperSpy = vi.fn<(props: UndercoverStepperProps) => null>(
    () => null,
  );
  vi.doMock('./components/UndercoverStepper', () => ({
    default: UndercoverStepperSpy,
  }));
  const WhiteGuyToggleSpy = vi.fn<(props: WhiteGuyToggleProps) => null>(
    () => null,
  );
  vi.doMock('./components/WhiteGuyToggle', () => ({
    default: WhiteGuyToggleSpy,
  }));

  const { default: GameSettings } = await import('.');

  const renderSettings = (isDisabled = false) =>
    render(
      <RoomContext
        value={{ room: MOCK_ROOM, isDisabled, sendCommand: sendCommandSpy }}
      >
        <GameSettings />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should let the host change the current settings', () => {
        renderSettings();

        const onChange = expect.any(Function) as unknown;
        expect(isViewerHostSpy).toHaveBeenCalledExactlyOnceWith(MOCK_ROOM);
        expect(CategoryPickerSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'food', isDisabled: false, onChange },
          undefined,
        );
        expect(UndercoverStepperSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 2, isDisabled: false, onChange },
          undefined,
        );
        expect(WhiteGuyToggleSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 0, isDisabled: false, onChange },
          undefined,
        );
        expect(screen.getByText('เลือกก่อนเริ่มเกม')).toBeInstanceOf(HTMLElement);
      });

      it('should describe each role beside its control', () => {
        renderSettings();

        const children = expect.anything() as unknown;
        expect(SettingRowSpy).toHaveBeenCalledTimes(2);
        expect(SettingRowSpy).toHaveBeenNthCalledWith(
          1,
          { label: 'Undercover', description: 'ได้คำต่างจากพลเมือง', children },
          undefined,
        );
        expect(SettingRowSpy).toHaveBeenNthCalledWith(
          2,
          {
            label: 'White Guy',
            description: 'ไม่มีคำลับ และได้ทายคำหนึ่งครั้งเมื่อถูกโหวตออก',
            children,
          },
          undefined,
        );
      });

      it('should state the players needed', () => {
        renderSettings();

        expect(screen.getByText('เกมนี้ต้องมีอย่างน้อย 5 คน')).toBeInstanceOf(
          HTMLElement,
        );
        expect(getMinimumPlayersSpy).toHaveBeenCalledExactlyOnceWith(
          MOCK_SETTINGS,
        );
      });
    });

    describe('event', () => {
      it('should change only the category', () => {
        renderSettings();

        act(() =>
          CategoryPickerSpy.mock.lastCall?.[0].onChange(Category.Places),
        );

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'updateSettings',
          settings: { ...MOCK_SETTINGS, category: 'places' },
        });
      });

      it('should change only the number of Undercover', () => {
        renderSettings();

        act(() => UndercoverStepperSpy.mock.lastCall?.[0].onChange(3));

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'updateSettings',
          settings: { ...MOCK_SETTINGS, undercovers: 3 },
        });
      });

      it('should change only the number of White Guy', () => {
        renderSettings();

        act(() => WhiteGuyToggleSpy.mock.lastCall?.[0].onChange(1));

        expect(sendCommandSpy).toHaveBeenCalledExactlyOnceWith({
          type: 'updateSettings',
          settings: { ...MOCK_SETTINGS, whiteGuys: 1 },
        });
      });
    });
  });

  describe.each`
    condition                | isHost   | isDisabled | text
    ${'viewer is a guest'}   | ${false} | ${false}   | ${'เจ้าของห้องเป็นคนตั้งค่า'}
    ${'nothing can be sent'} | ${true}  | ${true}    | ${'เลือกก่อนเริ่มเกม'}
  `('$condition', ({ isHost, isDisabled, text }) => {
    describe('display', () => {
      it('should lock every setting', () => {
        isViewerHostSpy.mockReturnValueOnce(isHost);

        renderSettings(isDisabled);

        const locked = expect.objectContaining({ isDisabled: true }) as unknown;
        expect(CategoryPickerSpy).toHaveBeenCalledExactlyOnceWith(
          locked,
          undefined,
        );
        expect(UndercoverStepperSpy).toHaveBeenCalledExactlyOnceWith(
          locked,
          undefined,
        );
        expect(WhiteGuyToggleSpy).toHaveBeenCalledExactlyOnceWith(
          locked,
          undefined,
        );
        expect(screen.getByText(text)).toBeInstanceOf(HTMLElement);
      });
    });
  });
});
