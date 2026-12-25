import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { AvatarSize } from 'common/components/Avatar/constants';
import type { AvatarProps } from 'common/components/Avatar/types';
import { Role } from 'modules/connection/constants';
import buildPlayer from 'testUtils/buildPlayer';

describe('<EliminationResult />', async () => {
  const MOCK_PLAYERS = [buildPlayer({ id: 'b', avatar: 3 })];

  const findPlayerSpy = vi.fn().mockReturnValue(MOCK_PLAYERS[0]);
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  const AvatarSpy = vi.fn<(props: AvatarProps) => null>(() => null);
  vi.doMock('common/components/Avatar', () => ({ default: AvatarSpy }));

  const { default: EliminationResult } = await import('.');

  const defaultProps = {
    players: MOCK_PLAYERS,
    eliminated: { playerId: 'b', role: Role.Civilian },
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should name the player with their picture', () => {
        render(<EliminationResult {...defaultProps} />);

        expect(findPlayerSpy).toHaveBeenCalledExactlyOnceWith({
          players: MOCK_PLAYERS,
          id: 'b',
        });
        expect(AvatarSpy).toHaveBeenCalledExactlyOnceWith(
          { index: 3, size: AvatarSize.Large },
          undefined,
        );
        expect(
          screen
            .getByRole('heading', { name: 'ชื่อ-b ถูกโหวตออก' })
            .getAttribute('tabindex'),
        ).toBe('-1');
      });
    });
  });

  describe.each`
    role               | text
    ${Role.Civilian}   | ${'เป็นพลเมือง'}
    ${Role.Undercover} | ${'เป็น Undercover'}
    ${Role.WhiteGuy}   | ${'เป็น White Guy'}
  `('role = $role', ({ role, text }) => {
    describe('display', () => {
      it('should reveal the role', () => {
        render(
          <EliminationResult
            {...defaultProps}
            eliminated={{ playerId: 'b', role }}
          />,
        );

        expect(screen.getByText(text)).toBeInstanceOf(HTMLElement);
      });
    });
  });

  describe('player is not in the room', () => {
    describe('display', () => {
      it('should render nothing', () => {
        findPlayerSpy.mockReturnValueOnce(undefined);

        const { container } = render(<EliminationResult {...defaultProps} />);

        expect(container.firstChild).toBeNull();
      });
    });
  });
});
