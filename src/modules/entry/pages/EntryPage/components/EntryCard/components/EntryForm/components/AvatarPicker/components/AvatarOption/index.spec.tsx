import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarProps } from 'common/components/Avatar/types';
import type { AvatarOptionProps } from './types';

describe('<AvatarOption />', async () => {
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));

  const { default: AvatarOption } = await import('.');

  const onSelectSpy = vi.fn<AvatarOptionProps['onSelect']>();
  const defaultProps: AvatarOptionProps = {
    index: 3,
    emoji: '🐰',
    isSelected: false,
    onSelect: onSelectSpy,
  };

  const button = () =>
    screen.getByRole<HTMLButtonElement>('button', {
      name: 'เลือกอวาตาร์ 🐰',
    });

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the avatar, not pressed and without a check mark', () => {
        render(<AvatarOption {...defaultProps} />);

        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { index: 3 },
          undefined,
        );
        expect(button().type).toBe('button');
        expect(button().getAttribute('aria-pressed')).toBe('false');
        expect(button().querySelector('svg')).toBeNull();
      });
    });

    describe('event', () => {
      it('should call onSelect() with its number when click', async () => {
        const user = userEvent.setup();
        render(<AvatarOption {...defaultProps} />);

        await user.click(button());

        expect(onSelectSpy).toHaveBeenCalledExactlyOnceWith(3);
      });
    });
  });

  describe('selected', () => {
    describe('display', () => {
      it('should be pressed and show a check mark', () => {
        render(<AvatarOption {...defaultProps} isSelected />);

        expect(button().getAttribute('aria-pressed')).toBe('true');
        expect(button().querySelector('svg')).not.toBeNull();
      });
    });
  });
});
