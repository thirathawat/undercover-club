import { act, render, screen } from '@testing-library/react';
import {
  createRef,
  type Dispatch,
  type MouseEvent,
  type ReactNode,
  type SetStateAction,
} from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { RequestType } from 'modules/connection/constants';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';
import type { EntryFormProps } from './components/EntryForm/types';
import type { EntryModeSwitchProps } from './components/EntryModeSwitch/types';
import type useEntryMode from './hooks/useEntryMode';
import type { EntryCardProps } from './types';

describe('<EntryCard />', async () => {
  const MOCK_CLICK_EVENT = {} as MouseEvent<HTMLButtonElement>;

  const recoveryTitleRef = createRef<HTMLHeadingElement>();
  const recoverButtonRef = createRef<HTMLButtonElement>();
  const setModeSpy = vi.fn<Dispatch<SetStateAction<EntryMode>>>();
  const startRecoverySpy = vi.fn<() => void>();
  const cancelRecoverySpy = vi.fn<() => void>();
  const openRulesDialogSpy = vi.fn<() => void>();
  const useRulesDialogSpy = vi.fn(() => ({
    openRulesDialog: openRulesDialogSpy,
  }));
  const useEntryModeSpy = vi.fn<typeof useEntryMode>();
  const ButtonSpy = vi.fn<(props: ButtonProps) => ReactNode>(
    (props) => props.children,
  );
  const EntryFormSpy = vi.fn<(props: EntryFormProps) => null>(() => null);
  const EntryModeSwitchSpy = vi.fn<(props: EntryModeSwitchProps) => null>(
    () => null,
  );
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  vi.doMock('modules/rules/hooks/useRulesDialog', () => ({
    default: useRulesDialogSpy,
  }));
  vi.doMock('./hooks/useEntryMode', () => ({ default: useEntryModeSpy }));
  vi.doMock('./components/EntryForm', () => ({ default: EntryFormSpy }));
  vi.doMock('./components/EntryModeSwitch', () => ({
    default: EntryModeSwitchSpy,
  }));

  const { default: EntryCard } = await import('.');

  const onEnterSpy = vi.fn<EntryCardProps['onEnter']>();
  const defaultProps: EntryCardProps = {
    isOnline: true,
    isBusy: false,
    onEnter: onEnterSpy,
  };

  const chooseMode = (mode: EntryMode) => {
    useEntryModeSpy.mockReturnValue({
      mode,
      setMode: setModeSpy,
      startRecovery: startRecoverySpy,
      cancelRecovery: cancelRecoverySpy,
      recoveryTitleRef,
      recoverButtonRef,
    });
  };
  const rulesButton = () => ({
    variant: 'text',
    onClick: openRulesDialogSpy,
    children: 'อ่านกติกาก่อนเล่น',
  });
  const recoverButton = (isDisabled: boolean) => ({
    ref: recoverButtonRef,
    variant: 'text',
    disabled: isDisabled,
    onClick: startRecoverySpy,
    children: 'กลับเข้าห้องเดิม',
  });
  const firstTimeButton = (isDisabled: boolean) => ({
    variant: 'text',
    disabled: isDisabled,
    onClick: cancelRecoverySpy,
    children: 'เข้าเล่นครั้งแรก',
  });
  const clickButton = (text: string) => {
    const [props] =
      ButtonSpy.mock.calls.find(([{ children }]) => children === text) ?? [];
    act(() => props?.onClick?.(MOCK_CLICK_EVENT));
  };

  beforeEach(() => {
    chooseMode(RequestType.Create);
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should render the switch and the form of the chosen mode', () => {
        render(<EntryCard {...defaultProps} />);

        expect(
          screen.getByRole('region', { name: 'เข้าร่วมเกม' }),
        ).toBeInstanceOf(HTMLElement);
        expect(useRulesDialogSpy).toHaveBeenCalledExactlyOnceWith();
        expect(useEntryModeSpy).toHaveBeenCalledExactlyOnceWith(undefined);
        expect(EntryModeSwitchSpy).toHaveBeenCalledExactlyOnceWith(
          { mode: 'create', isDisabled: false, onChange: setModeSpy },
          undefined,
        );
        expect(EntryFormSpy).toHaveBeenCalledExactlyOnceWith(
          {
            mode: 'create',
            invitedCode: undefined,
            isOnline: true,
            isBusy: false,
            onEnter: onEnterSpy,
          },
          undefined,
        );
      });

      it('should explain creating a room and offer only the rules', () => {
        render(<EntryCard {...defaultProps} />);

        expect(
          screen.getByText('สร้างแล้วแชร์รหัสให้เพื่อน · ไม่ต้องสมัคร'),
        ).toBeInstanceOf(HTMLElement);
        expect(screen.queryByRole('heading')).toBeNull();
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          rulesButton(),
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should open the rules when click the rules button', () => {
        render(<EntryCard {...defaultProps} />);

        clickButton('อ่านกติกาก่อนเล่น');

        expect(openRulesDialogSpy).toHaveBeenCalledExactlyOnceWith(
          MOCK_CLICK_EVENT,
        );
      });
    });
  });

  describe('an invitation code is given', () => {
    describe('display', () => {
      it('should give the code to the mode and the form', () => {
        render(<EntryCard {...defaultProps} invitedCode="ABC234" />);

        expect(useEntryModeSpy).toHaveBeenCalledExactlyOnceWith('ABC234');
        expect(EntryFormSpy).toHaveBeenCalledExactlyOnceWith(
          {
            mode: 'create',
            invitedCode: 'ABC234',
            isOnline: true,
            isBusy: false,
            onEnter: onEnterSpy,
          },
          undefined,
        );
      });
    });
  });

  describe('offline', () => {
    describe('display', () => {
      it('should tell the form', () => {
        render(<EntryCard {...defaultProps} isOnline={false} />);

        expect(EntryFormSpy).toHaveBeenCalledExactlyOnceWith(
          {
            mode: 'create',
            invitedCode: undefined,
            isOnline: false,
            isBusy: false,
            onEnter: onEnterSpy,
          },
          undefined,
        );
      });
    });
  });

  describe('mode is join', () => {
    beforeEach(() => {
      chooseMode(RequestType.Join);
    });

    describe('display', () => {
      it('should explain joining and offer recovery', () => {
        render(<EntryCard {...defaultProps} />);

        expect(
          screen.getByText('หากเข้าห้องไม่ได้ ให้ตรวจรหัสหรือขอรหัสใหม่จากเพื่อน'),
        ).toBeInstanceOf(HTMLElement);
        expect(screen.queryByRole('heading')).toBeNull();
        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          recoverButton(false),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(2, rulesButton(), undefined);
      });
    });

    describe('event', () => {
      it('should start recovery when click the recovery button', () => {
        render(<EntryCard {...defaultProps} />);

        clickButton('กลับเข้าห้องเดิม');

        expect(startRecoverySpy).toHaveBeenCalledExactlyOnceWith(
          MOCK_CLICK_EVENT,
        );
        expect(cancelRecoverySpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('mode is recover', () => {
    beforeEach(() => {
      chooseMode(RequestType.Recover);
    });

    describe('display', () => {
      it('should show the recovery title that can take the focus', () => {
        render(<EntryCard {...defaultProps} />);

        const title = screen.getByRole('heading', { name: 'กลับเข้าห้องเดิม' });
        expect(recoveryTitleRef.current).toBe(title);
        expect(title.getAttribute('tabindex')).toBe('-1');
        expect(
          screen.getByText('กรอกรหัสห้อง ชื่อเดิม และ PIN เพื่อกลับไปยังที่นั่งเดิม'),
        ).toBeInstanceOf(HTMLElement);
        expect(
          screen.getByText('กลับมาด้วยชื่อเดิมเพื่อรับคำลับและสถานะเดิม'),
        ).toBeInstanceOf(HTMLElement);
        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(
          1,
          firstTimeButton(false),
          undefined,
        );
        expect(ButtonSpy).toHaveBeenNthCalledWith(2, rulesButton(), undefined);
      });
    });

    describe('event', () => {
      it('should cancel recovery when click the first time button', () => {
        render(<EntryCard {...defaultProps} />);

        clickButton('เข้าเล่นครั้งแรก');

        expect(cancelRecoverySpy).toHaveBeenCalledExactlyOnceWith(
          MOCK_CLICK_EVENT,
        );
        expect(startRecoverySpy).not.toHaveBeenCalled();
      });
    });
  });

  describe('a request is running', () => {
    describe('display', () => {
      it('should disable the switch and the form, not the rules', () => {
        render(<EntryCard {...defaultProps} isBusy />);

        expect(EntryModeSwitchSpy).toHaveBeenCalledExactlyOnceWith(
          { mode: 'create', isDisabled: true, onChange: setModeSpy },
          undefined,
        );
        expect(EntryFormSpy).toHaveBeenCalledExactlyOnceWith(
          {
            mode: 'create',
            invitedCode: undefined,
            isOnline: true,
            isBusy: true,
            onEnter: onEnterSpy,
          },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          rulesButton(),
          undefined,
        );
      });
    });
  });

  describe.each`
    mode                   | link
    ${RequestType.Join}    | ${recoverButton}
    ${RequestType.Recover} | ${firstTimeButton}
  `('a request is running and mode = $mode', ({ mode, link }) => {
    describe('display', () => {
      it('should disable the link to the other way in', () => {
        chooseMode(mode);

        render(<EntryCard {...defaultProps} isBusy />);

        expect(ButtonSpy).toHaveBeenCalledTimes(2);
        expect(ButtonSpy).toHaveBeenNthCalledWith(1, link(true), undefined);
      });
    });
  });
});
