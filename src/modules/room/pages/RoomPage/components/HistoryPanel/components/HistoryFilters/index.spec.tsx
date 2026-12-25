import { act, render } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import buildHistoryEntry from 'testUtils/buildHistoryEntry';
import type { FilterSelectProps } from './components/FilterSelect/types';

describe('<HistoryFilters />', async () => {
  const MOCK_HISTORY = [buildHistoryEntry({ id: 1 })];
  const MOCK_FILTER = { game: '1', round: '2', playerId: 'a' };
  const MOCK_OPTIONS = {
    games: new Map([['1', 'game']]),
    rounds: new Map([['2', 'round']]),
    players: new Map([['a', 'player']]),
  };

  const onChangeSpy = vi.fn();
  const getFilterOptionsSpy = vi.fn().mockReturnValue(MOCK_OPTIONS);
  vi.doMock('./utils/getFilterOptions', () => ({
    default: getFilterOptionsSpy,
  }));
  const FilterSelectSpy = vi.fn<(props: FilterSelectProps) => null>(() => null);
  vi.doMock('./components/FilterSelect', () => ({ default: FilterSelectSpy }));

  const { default: HistoryFilters } = await import('.');

  const defaultProps = {
    history: MOCK_HISTORY,
    filter: MOCK_FILTER,
    onChange: onChangeSpy,
  };

  describe('normal behavior', () => {
    describe('display', () => {
      it('should offer a menu for game, round and player', () => {
        render(<HistoryFilters {...defaultProps} />);

        const onChange = expect.any(Function) as unknown;
        expect(getFilterOptionsSpy).toHaveBeenCalledExactlyOnceWith({
          history: MOCK_HISTORY,
          game: '1',
        });
        expect(FilterSelectSpy).toHaveBeenCalledTimes(3);
        expect(FilterSelectSpy).toHaveBeenNthCalledWith(
          1,
          {
            label: 'เกม',
            allLabel: 'ทุกเกม',
            options: MOCK_OPTIONS.games,
            value: '1',
            onChange,
          },
          undefined,
        );
        expect(FilterSelectSpy).toHaveBeenNthCalledWith(
          2,
          {
            label: 'รอบ',
            allLabel: 'ทุกรอบ',
            options: MOCK_OPTIONS.rounds,
            value: '2',
            onChange,
          },
          undefined,
        );
        expect(FilterSelectSpy).toHaveBeenNthCalledWith(
          3,
          {
            label: 'ผู้เล่น',
            allLabel: 'ทุกคน',
            options: MOCK_OPTIONS.players,
            value: 'a',
            onChange,
          },
          undefined,
        );
      });
    });
  });

  describe.each`
    menu        | index | value  | filter
    ${'game'}   | ${0}  | ${'2'} | ${{ game: '2', round: '', playerId: 'a' }}
    ${'round'}  | ${1}  | ${'3'} | ${{ game: '1', round: '3', playerId: 'a' }}
    ${'player'} | ${2}  | ${''}  | ${{ game: '1', round: '2', playerId: '' }}
  `('$menu menu', ({ index, value, filter }) => {
    describe('event', () => {
      it(`should call onChange() when "${value}" is chosen`, () => {
        render(<HistoryFilters {...defaultProps} />);

        act(() => FilterSelectSpy.mock.calls[index]?.[0].onChange(value));

        expect(onChangeSpy).toHaveBeenCalledExactlyOnceWith(filter);
      });
    });
  });
});
