import type { HistoryEntry } from 'modules/connection/types';
import { SHOW_ALL_FILTER } from 'modules/room/pages/RoomPage/components/HistoryPanel/constants';
import filterHistory from 'modules/room/pages/RoomPage/components/HistoryPanel/utils/filterHistory';
import { ROUND } from 'modules/room/locales/history';
import { GAME } from 'modules/room/locales/room';
import type { GetFilterOptionsParams, GetFilterOptionsReturn } from './types';

/**
 * Lists what the clues can be filtered by.
 *
 * @returns The games, the rounds of the chosen game and the players, including
 * players who have left
 *
 * @example
 * ```ts
 * getFilterOptions({ history, game: '1' }).rounds // Map { '1' => 'รอบ 1' }
 * ```
 */
export default function getFilterOptions({
  history,
  game,
}: GetFilterOptionsParams): GetFilterOptionsReturn {
  const inGame = filterHistory({
    history,
    filter: { ...SHOW_ALL_FILTER, game },
  });
  const rounds = inGame
    .map((entry): number => entry.round)
    .sort((...[first, second]: [number, number]): number => first - second);

  return {
    games: new Map(
      history.map((entry: HistoryEntry): [string, string] => [
        String(entry.game),
        GAME(entry.game),
      ]),
    ),
    rounds: new Map(
      rounds.map((round): [string, string] => [String(round), ROUND(round)]),
    ),
    players: new Map(
      history.map(({ playerId, name }): [string, string] => [playerId, name]),
    ),
  };
}
