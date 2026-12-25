import { act, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import type { Room } from 'modules/connection/types';
import RoomContext from 'modules/room/contexts/RoomContext';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import buildRoom from 'testUtils/buildRoom';
import type { EmptyHistoryProps } from './components/EmptyHistory/types';
import type { HistoryFiltersProps } from './components/HistoryFilters/types';
import type { HistoryRoundProps } from './components/HistoryRound/types';

describe('<HistoryPanel />', async () => {
  const MOCK_HISTORY = [
    buildHistoryEntry({ id: 1 }),
    buildHistoryEntry({ id: 2, round: 2 }),
  ];
  const MOCK_ROOM = buildRoom({ history: MOCK_HISTORY });
  const MOCK_FILTER = { game: '1', round: '2', playerId: 'a' };
  const MOCK_EMPTY_FILTER = { game: '', round: '', playerId: '' };
  const MOCK_GROUP = { game: 1, round: 2, entries: MOCK_HISTORY.slice(1) };

  const sendCommandSpy = vi.fn();
  const filterHistorySpy = vi.fn().mockReturnValue(MOCK_HISTORY);
  const groupByRoundSpy = vi
    .fn()
    .mockReturnValue([{ key: '1/2', ...MOCK_GROUP }]);
  vi.doMock('./utils/filterHistory', () => ({ default: filterHistorySpy }));
  vi.doMock('./utils/groupByRound', () => ({ default: groupByRoundSpy }));
  const EmptyHistorySpy = vi.fn<(props: EmptyHistoryProps) => null>(() => null);
  vi.doMock('./components/EmptyHistory', () => ({ default: EmptyHistorySpy }));
  const HistoryFiltersSpy = vi.fn<(props: HistoryFiltersProps) => null>(
    () => null,
  );
  vi.doMock('./components/HistoryFilters', () => ({
    default: HistoryFiltersSpy,
  }));
  const HistoryRoundSpy = vi.fn<(props: HistoryRoundProps) => null>(() => null);
  vi.doMock('./components/HistoryRound', () => ({ default: HistoryRoundSpy }));

  const { default: HistoryPanel } = await import('.');

  const renderPanel = (room: Room = MOCK_ROOM) =>
    render(
      <RoomContext
        value={{ room, isDisabled: false, sendCommand: sendCommandSpy }}
      >
        <HistoryPanel />
      </RoomContext>,
    );

  describe('normal behavior', () => {
    describe('display', () => {
      it('should show each round of the matching clues', () => {
        renderPanel();

        expect(filterHistorySpy).toHaveBeenCalledExactlyOnceWith({
          history: MOCK_HISTORY,
          filter: MOCK_EMPTY_FILTER,
        });
        expect(groupByRoundSpy).toHaveBeenCalledExactlyOnceWith(MOCK_HISTORY);
        expect(HistoryRoundSpy).toHaveBeenCalledExactlyOnceWith(
          { ...MOCK_GROUP, viewerId: 'a' },
          undefined,
        );
        expect(HistoryFiltersSpy).toHaveBeenCalledExactlyOnceWith(
          {
            history: MOCK_HISTORY,
            filter: MOCK_EMPTY_FILTER,
            onChange: expect.any(Function),
          },
          undefined,
        );
        expect(screen.getByRole('region', { name: 'สมุดคำใบ้' })).toBeInstanceOf(
          HTMLElement,
        );
        expect(screen.getByText('2 คำใบ้')).toBeInstanceOf(HTMLElement);
        expect(
          screen
            .getByRole('heading', { name: 'สมุดคำใบ้' })
            .getAttribute('tabindex'),
        ).toBe('-1');
        expect(
          screen.getByText('บันทึก 2 คำใบ้ · เรียงจากเก่าไปใหม่'),
        ).toBeInstanceOf(HTMLElement);
        expect(EmptyHistorySpy).not.toHaveBeenCalled();
      });
    });

    describe('event', () => {
      it('should filter by what the menus choose', () => {
        renderPanel();

        act(() => HistoryFiltersSpy.mock.lastCall?.[0].onChange(MOCK_FILTER));

        expect(filterHistorySpy).toHaveBeenCalledTimes(2);
        expect(filterHistorySpy).toHaveBeenNthCalledWith(2, {
          history: MOCK_HISTORY,
          filter: MOCK_FILTER,
        });
        expect(HistoryFiltersSpy).toHaveBeenCalledTimes(2);
        expect(HistoryFiltersSpy).toHaveBeenNthCalledWith(
          2,
          expect.objectContaining({ filter: MOCK_FILTER }),
          undefined,
        );
      });
    });
  });

  describe('no clue matches', () => {
    describe('display', () => {
      it('should offer to show all clues', () => {
        filterHistorySpy.mockReturnValueOnce([]);

        renderPanel();

        expect(EmptyHistorySpy).toHaveBeenCalledExactlyOnceWith(
          { isFiltered: true, onShowAll: expect.any(Function) },
          undefined,
        );
      });
    });

    describe('event', () => {
      it('should clear the filters and focus the title when EmptyHistory calls onShowAll()', () => {
        renderPanel();
        filterHistorySpy.mockReturnValueOnce([]);
        act(() => HistoryFiltersSpy.mock.lastCall?.[0].onChange(MOCK_FILTER));

        act(() => EmptyHistorySpy.mock.lastCall?.[0].onShowAll());

        expect(HistoryFiltersSpy).toHaveBeenCalledTimes(3);
        expect(HistoryFiltersSpy).toHaveBeenNthCalledWith(
          3,
          expect.objectContaining({ filter: MOCK_EMPTY_FILTER }),
          undefined,
        );
        expect(document.activeElement).toBe(
          screen.getByRole('heading', { name: 'สมุดคำใบ้' }),
        );
      });
    });
  });

  describe('no clue was given yet', () => {
    describe('display', () => {
      it('should explain the empty book without filters', () => {
        filterHistorySpy.mockReturnValueOnce([]);

        renderPanel(buildRoom());

        expect(HistoryFiltersSpy).not.toHaveBeenCalled();
        expect(EmptyHistorySpy).toHaveBeenCalledExactlyOnceWith(
          { isFiltered: false, onShowAll: expect.any(Function) },
          undefined,
        );
        expect(screen.getByText('0 คำใบ้')).toBeInstanceOf(HTMLElement);
      });
    });
  });
});
