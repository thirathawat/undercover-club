import { render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import buildPlayer from 'testUtils/buildPlayer';
import type { VoteTallyRowProps } from './components/VoteTallyRow/types';

describe('<VoteTally />', async () => {
  const MOCK_PLAYERS = [buildPlayer({ id: 'a' })];

  const findPlayerSpy = vi.fn();
  vi.doMock('modules/room/utils/findPlayer', () => ({
    default: findPlayerSpy,
  }));
  const VoteTallyRowSpy = vi.fn<(props: VoteTallyRowProps) => null>(() => null);
  vi.doMock('./components/VoteTallyRow', () => ({ default: VoteTallyRowSpy }));

  const { default: VoteTally } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show each player with the total, and name who has left', () => {
        findPlayerSpy.mockReturnValueOnce(MOCK_PLAYERS[0]);

        render(<VoteTally players={MOCK_PLAYERS} counts={{ a: 2, gone: 1 }} />);

        expect(findPlayerSpy).toHaveBeenCalledTimes(2);
        expect(findPlayerSpy).toHaveBeenNthCalledWith(1, {
          players: MOCK_PLAYERS,
          id: 'a',
        });
        expect(findPlayerSpy).toHaveBeenNthCalledWith(2, {
          players: MOCK_PLAYERS,
          id: 'gone',
        });
        expect(VoteTallyRowSpy).toHaveBeenCalledTimes(2);
        expect(VoteTallyRowSpy).toHaveBeenNthCalledWith(
          1,
          { name: 'ชื่อ-a', count: 2, total: 3 },
          undefined,
        );
        expect(VoteTallyRowSpy).toHaveBeenNthCalledWith(
          2,
          { name: 'ผู้เล่นที่ออก', count: 1, total: 3 },
          undefined,
        );
      });
    });
  });
});
