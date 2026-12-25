import { Phase } from 'modules/connection/constants';
import type { Room } from 'modules/connection/types';
import * as locales from 'modules/room/locales/room';
import { PHASE_TEXT_MAPPER } from 'modules/room/pages/RoomPage/mappers';
import findPlayer from 'modules/room/utils/findPlayer';

/**
 * Words the progress of the game for a screen reader.
 *
 * @param room - The room as the viewer sees it
 * @returns The phase, with the speaker or the number of votes where it has one
 *
 * @example
 * ```ts
 * describeProgress(room) // 'โหวต 2 คนโหวตแล้ว'
 * ```
 */
export default function describeProgress({ stage, players }: Room): string {
  const phase = PHASE_TEXT_MAPPER[stage.phase];
  if (stage.phase === Phase.Vote) {
    return `${phase} ${locales.VOTES_CAST(stage.cast)}`;
  }
  if (stage.phase === Phase.Clue) {
    const speaker = findPlayer({ players, id: stage.speakerId });
    return speaker ? `${phase} ${locales.TURN_OF(speaker.name)}` : phase;
  }
  return phase;
}
