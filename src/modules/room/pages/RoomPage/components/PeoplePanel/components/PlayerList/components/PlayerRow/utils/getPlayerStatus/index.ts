import { Phase } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/people';
import { HOST } from 'modules/room/locales/room';
import { ROLE_TEXT_MAPPER } from './mappers';
import type { GetPlayerStatusParams } from './types';

/**
 * Says the most important thing about a player right now.
 *
 * @returns The revealed role first, once the player is out or the game is over,
 * then being disconnected, then what the player is doing
 *
 * @example
 * ```ts
 * getPlayerStatus({ room, player }) // 'กำลังให้คำใบ้'
 * ```
 */
export default function getPlayerStatus({
  room,
  player,
}: GetPlayerStatusParams): string {
  const { stage, hostId } = room;
  if (player.role) {
    return ROLE_TEXT_MAPPER[player.role];
  }
  if (!player.connected) {
    return locales.DISCONNECTED;
  }
  if (stage.phase === Phase.Clue && stage.speakerId === player.id) {
    return locales.SPEAKING;
  }
  if (stage.phase === Phase.Reveal) {
    return player.ready ? locales.READY : locales.READING_SECRET;
  }
  return player.id === hostId ? HOST : locales.IN_ROOM;
}
