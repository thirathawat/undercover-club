import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';
import type { AvatarProps } from 'common/components/Avatar/types';
import buildPlayer from 'testUtils/buildPlayer';

describe('<CandidateOption />', async () => {
  const onChooseSpy = vi.fn();
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));

  const { default: CandidateOption } = await import('.');

  const defaultProps = {
    player: buildPlayer({ id: 'b', avatar: 3 }),
    isChosen: false,
    isDisabled: false,
    onChoose: onChooseSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show the picture of the player', () => {
        render(<CandidateOption {...defaultProps} />);

        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { index: 3 },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should call onChoose() with the ID when clicked', async () => {
        render(<CandidateOption {...defaultProps} />);

        await userEvent.click(
          screen.getByRole('button', { name: 'ชื่อ-b', pressed: false }),
        );

        expect(onChooseSpy).toHaveBeenCalledExactlyOnceWith('b');
      });
    });
  });

  describe('player is chosen', () => {
    describe('display', () => {
      it('should be pressed', () => {
        render(<CandidateOption {...defaultProps} isChosen />);

        expect(
          screen.getByRole('button', { name: 'ชื่อ-b', pressed: true }),
        ).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('option is disabled', () => {
    describe('display', () => {
      it('should not be available', () => {
        render(<CandidateOption {...defaultProps} isDisabled />);

        expect(screen.getByRole<HTMLButtonElement>('button').disabled).toBe(
          true,
        );
      });
    });
  });
});
