import { act, render, screen } from '@testing-library/react';
import type { ReactElement } from 'react';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarOptionProps } from './components/AvatarOption/types';
import type { AvatarPickerProps } from './types';

describe('<AvatarPicker />', async () => {
  const MOCK_EMOJIS = ['🦊', '🐸', '🐻', '🐰', '🐱', '🐼', '🐙', '🐯'];

  // NOTE: A plain button shows whether the option sits in the disabled group.
  const AvatarOptionSpy = vi.fn<(props: AvatarOptionProps) => ReactElement>(
    (props) => <button type="button">{props.emoji}</button>,
  );
  vi.doMock('./components/AvatarOption', () => ({ default: AvatarOptionSpy }));

  const { default: AvatarPicker } = await import('.');

  const onChangeSpy = vi.fn<AvatarPickerProps['onChange']>();
  const defaultProps: AvatarPickerProps = {
    value: 2,
    isDisabled: false,
    onChange: onChangeSpy,
  };

  const button = (name: string) => screen.getByRole('button', { name });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer the first eight avatars with the chosen one selected', () => {
        render(<AvatarPicker {...defaultProps} />);

        expect(
          screen.getByRole('group', { name: 'เลือกตัวแทนของคุณ' }),
        ).toBeInstanceOf(HTMLElement);
        expect(AvatarOptionSpy).toHaveBeenCalledTimes(8);
        for (const [index, emoji] of MOCK_EMOJIS.entries()) {
          expect(AvatarOptionSpy).toHaveBeenNthCalledWith(
            index + 1,
            {
              index,
              emoji,
              isSelected: index === 2,
              onSelect: onChangeSpy,
            },
            undefined,
          );
        }
        expect(button('🦊').matches(':disabled')).toBe(false);
      });
    });

    describe('event', () => {
      it('should call onChange() with the avatar number when click an option', () => {
        render(<AvatarPicker {...defaultProps} />);

        act(() => AvatarOptionSpy.mock.calls[3]?.[0].onSelect(3));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(3);
      });
    });
  });

  describe('disabled', () => {
    describe('display', () => {
      it('should disable every option', () => {
        render(<AvatarPicker {...defaultProps} isDisabled />);

        expect(button('🦊').matches(':disabled')).toBe(true);
        expect(button('🐯').matches(':disabled')).toBe(true);
      });
    });
  });
});
