import { ALL_VALUE } from 'modules/room/pages/RoomPage/components/HistoryPanel/constants';
import * as locales from 'modules/room/locales/history';
import FilterSelect from './components/FilterSelect';
import styles from './styles.module.css';
import type { HistoryFiltersProps } from './types';
import getFilterOptions from './utils/getFilterOptions';

/**
 * Menus that narrow the clues by game, round and player.
 * Props: {@link HistoryFiltersProps}.
 *
 * Choosing another game clears the round, which may not exist in it.
 *
 * @example States
 * ```tsx
 * <HistoryFilters
 *   history={room.history}
 *   filter={SHOW_ALL_FILTER}
 *   onChange={setFilter}
 * />
 * ```
 */
export default function HistoryFilters({
  history,
  filter,
  onChange,
}: HistoryFiltersProps) {
  const { game, round, playerId } = filter;
  const { games, rounds, players } = getFilterOptions({ history, game });

  /** Shows one game, with every round of it. */
  const handleGameChange = (value: string) =>
    onChange({ ...filter, game: value, round: ALL_VALUE });
  /** Shows one round. */
  const handleRoundChange = (value: string) =>
    onChange({ ...filter, round: value });
  /** Shows the clues of one player. */
  const handlePlayerChange = (value: string) =>
    onChange({ ...filter, playerId: value });

  return (
    <div className={styles.filters}>
      <FilterSelect
        label={locales.GAME_FILTER}
        allLabel={locales.ALL_GAMES}
        options={games}
        value={game}
        onChange={handleGameChange}
      />
      <FilterSelect
        label={locales.ROUND_FILTER}
        allLabel={locales.ALL_ROUNDS}
        options={rounds}
        value={round}
        onChange={handleRoundChange}
      />
      <FilterSelect
        label={locales.PLAYER_FILTER}
        allLabel={locales.ALL_PLAYERS}
        options={players}
        value={playerId}
        onChange={handlePlayerChange}
      />
    </div>
  );
}
