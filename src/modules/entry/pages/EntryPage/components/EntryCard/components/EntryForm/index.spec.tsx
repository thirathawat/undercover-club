import { fireEvent, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type {
  Dispatch,
  ReactElement,
  ReactNode,
  SetStateAction,
  SyntheticEvent,
} from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { ButtonProps } from 'common/components/Button/types';
import { RequestType } from 'modules/connection/constants';
import type { AvatarPickerProps } from './components/AvatarPicker/types';
import type { NameFieldProps } from './components/NameField/types';
import type { PinFieldProps } from './components/PinField/types';
import type { RoomCodeFieldProps } from './components/RoomCodeField/types';
import type useEntryForm from './hooks/useEntryForm';
import type { EntryFormProps } from './types';

describe('<EntryForm />', async () => {
  const setNameSpy = vi.fn<Dispatch<SetStateAction<string>>>();
  const setCodeSpy = vi.fn<Dispatch<SetStateAction<string>>>();
  const setAvatarSpy = vi.fn<Dispatch<SetStateAction<number>>>();
  const handleSubmitSpy = vi.fn<
    (event: SyntheticEvent<HTMLFormElement>) => void
  >((event) => event.preventDefault());
  const useEntryFormSpy = vi.fn<typeof useEntryForm>(() => ({
    name: 'Mint',
    setName: setNameSpy,
    code: 'ABC234',
    setCode: setCodeSpy,
    avatar: 2,
    setAvatar: setAvatarSpy,
    handleSubmit: handleSubmitSpy,
  }));
  const ButtonSpy = vi.fn<(props: ButtonProps) => ReactNode>(
    (props) => props.children,
  );
  const NameFieldSpy = vi.fn<(props: NameFieldProps) => null>(() => null);
  const RoomCodeFieldSpy = vi.fn<(props: RoomCodeFieldProps) => null>(
    () => null,
  );
  const AvatarPickerSpy = vi.fn<(props: AvatarPickerProps) => null>(() => null);
  // NOTE: It keeps what is typed in the DOM, as the real field does, so a remount shows.
  const PinFieldSpy = vi.fn<(props: PinFieldProps) => ReactElement>(() => (
    <input aria-label="pin" />
  ));
  vi.doMock('common/components/Button', () => ({ default: ButtonSpy }));
  vi.doMock('./hooks/useEntryForm', () => ({ default: useEntryFormSpy }));
  vi.doMock('./components/NameField', () => ({ default: NameFieldSpy }));
  vi.doMock('./components/RoomCodeField', () => ({
    default: RoomCodeFieldSpy,
  }));
  vi.doMock('./components/PinField', () => ({ default: PinFieldSpy }));
  vi.doMock('./components/AvatarPicker', () => ({ default: AvatarPickerSpy }));

  const { default: EntryForm } = await import('.');

  const onEnterSpy = vi.fn<EntryFormProps['onEnter']>();
  const defaultProps: EntryFormProps = {
    mode: RequestType.Create,
    isOnline: true,
    isBusy: false,
    onEnter: onEnterSpy,
  };

  const pin = () => screen.getByLabelText<HTMLInputElement>('pin');
  const submitButton = (text: string, isDisabled: boolean) => ({
    type: 'submit',
    disabled: isDisabled,
    children: text,
  });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should give the typed values to the fields of creating a room', () => {
        render(<EntryForm {...defaultProps} />);

        expect(useEntryFormSpy).toHaveBeenCalledExactlyOnceWith({
          mode: 'create',
          invitedCode: undefined,
          onEnter: onEnterSpy,
        });
        expect(NameFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'Mint', isDisabled: false, onChange: setNameSpy },
          undefined,
        );
        expect(PinFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { isKnown: false, isDisabled: false },
          undefined,
        );
        expect(AvatarPickerSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 2, isDisabled: false, onChange: setAvatarSpy },
          undefined,
        );
        expect(RoomCodeFieldSpy).not.toHaveBeenCalled();
      });

      it('should offer to create the room', () => {
        render(<EntryForm {...defaultProps} />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton('สร้างห้อง', false),
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should call handleSubmit() when submit the form', () => {
        const { container } = render(<EntryForm {...defaultProps} />);
        const form = container.querySelector('form') as HTMLFormElement;

        fireEvent.submit(form);

        expect(handleSubmitSpy).toHaveBeenCalledExactlyOnceWith(
          expect.objectContaining({ type: 'submit', target: form }),
        );
      });
    });
  });

  describe('mode is join', () => {
    describe('display', () => {
      it('should ask for the room code as well', () => {
        render(
          <EntryForm
            {...defaultProps}
            mode={RequestType.Join}
            invitedCode="ABC234"
          />,
        );

        expect(useEntryFormSpy).toHaveBeenCalledExactlyOnceWith({
          mode: 'join',
          invitedCode: 'ABC234',
          onEnter: onEnterSpy,
        });
        expect(RoomCodeFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'ABC234', isDisabled: false, onChange: setCodeSpy },
          undefined,
        );
        expect(AvatarPickerSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 2, isDisabled: false, onChange: setAvatarSpy },
          undefined,
        );
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton('เข้าห้อง', false),
          undefined,
        );
      });
    });
  });

  describe('mode is recover', () => {
    describe('display', () => {
      it('should ask for the code and the known PIN but no avatar', () => {
        render(<EntryForm {...defaultProps} mode={RequestType.Recover} />);

        expect(RoomCodeFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'ABC234', isDisabled: false, onChange: setCodeSpy },
          undefined,
        );
        expect(PinFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { isKnown: true, isDisabled: false },
          undefined,
        );
        expect(AvatarPickerSpy).not.toHaveBeenCalled();
        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton('กลับเข้าห้องเดิม', false),
          undefined,
        );
      });
    });
  });

  describe.each`
    from                   | to
    ${RequestType.Create}  | ${RequestType.Join}
    ${RequestType.Join}    | ${RequestType.Recover}
    ${RequestType.Recover} | ${RequestType.Join}
  `('the mode changes from $from to $to', ({ from, to }) => {
    describe('display', () => {
      it('should clear the PIN', async () => {
        const user = userEvent.setup();
        const { rerender } = render(
          <EntryForm {...defaultProps} mode={from} />,
        );
        await user.type(pin(), '012345');

        rerender(<EntryForm {...defaultProps} mode={to} />);

        expect(pin().value).toBe('');
      });
    });
  });

  describe('offline', () => {
    describe('display', () => {
      it('should block sending while the fields stay editable', () => {
        render(<EntryForm {...defaultProps} isOnline={false} />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton('กำลังเชื่อมต่อ…', true),
          undefined,
        );
        expect(NameFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'Mint', isDisabled: false, onChange: setNameSpy },
          undefined,
        );
        expect(PinFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { isKnown: false, isDisabled: false },
          undefined,
        );
        expect(AvatarPickerSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 2, isDisabled: false, onChange: setAvatarSpy },
          undefined,
        );
      });
    });
  });

  describe('offline with a running request', () => {
    describe('display', () => {
      it('should show the progress rather than connecting', () => {
        render(<EntryForm {...defaultProps} isOnline={false} isBusy />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton('กำลังสร้างห้อง…', true),
          undefined,
        );
      });
    });
  });

  describe.each`
    mode                   | text
    ${RequestType.Create}  | ${'กำลังสร้างห้อง…'}
    ${RequestType.Join}    | ${'กำลังเข้าห้อง…'}
    ${RequestType.Recover} | ${'กำลังกลับเข้าห้อง…'}
  `('a request of mode = $mode is running', ({ mode, text }) => {
    describe('display', () => {
      it('should show its progress and block sending', () => {
        render(<EntryForm {...defaultProps} mode={mode} isBusy />);

        expect(ButtonSpy).toHaveBeenCalledExactlyOnceWith(
          submitButton(text, true),
          undefined,
        );
      });
    });
  });

  describe('a request is running', () => {
    describe('display', () => {
      it('should freeze every field', () => {
        render(<EntryForm {...defaultProps} mode={RequestType.Join} isBusy />);

        expect(NameFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'Mint', isDisabled: true, onChange: setNameSpy },
          undefined,
        );
        expect(RoomCodeFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 'ABC234', isDisabled: true, onChange: setCodeSpy },
          undefined,
        );
        expect(PinFieldSpy).toHaveBeenCalledExactlyOnceWith(
          { isKnown: false, isDisabled: true },
          undefined,
        );
        expect(AvatarPickerSpy).toHaveBeenCalledExactlyOnceWith(
          { value: 2, isDisabled: true, onChange: setAvatarSpy },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should keep the PIN once the request is over', async () => {
        const user = userEvent.setup();
        const { rerender } = render(<EntryForm {...defaultProps} />);
        await user.type(pin(), '012345');

        rerender(<EntryForm {...defaultProps} isBusy />);
        rerender(<EntryForm {...defaultProps} />);

        expect(pin().value).toBe('012345');
      });
    });
  });
});
