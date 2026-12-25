import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import type { HistoryEntryItemProps } from './components/HistoryEntryItem/types';

describe('<HistoryRound />', async () => {
  const MOCK_OWN = buildHistoryEntry({ id: 1 });
  const MOCK_OTHER = buildHistoryEntry({ id: 2, playerId: 'b' });

  const HistoryEntryItemSpy = vi.fn<(props: HistoryEntryItemProps) => null>(
    () => null,
  );
  vi.doMock('./components/HistoryEntryItem', () => ({
    default: HistoryEntryItemSpy,
  }));

  const { default: HistoryRound } = await import('.');

  describe('normal behavior', () => {
    describe('display', () => {
      it('should list the clues under the round and mark the own ones', () => {
        render(
          <HistoryRound
            game={2}
            round={3}
            entries={[MOCK_OWN, MOCK_OTHER]}
            viewerId="a"
          />,
        );

        expect(
          screen.getByRole('heading', { name: 'เกม 2 · รอบ 3' }),
        ).toBeInstanceOf(HTMLElement);
        expect(HistoryEntryItemSpy).toHaveBeenCalledTimes(2);
        expect(HistoryEntryItemSpy).toHaveBeenNthCalledWith(
          1,
          { entry: MOCK_OWN, isOwn: true },
          undefined,
        );
        expect(HistoryEntryItemSpy).toHaveBeenNthCalledWith(
          2,
          { entry: MOCK_OTHER, isOwn: false },
          undefined,
        );
      });
    });
  });
});
