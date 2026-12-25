import GuessOutcome from 'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome';
import VoteTally from 'modules/room/pages/RoomPage/components/StageView/components/VoteTally';
import * as locales from 'modules/room/locales/finished';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import findPlayer from 'modules/room/utils/findPlayer';
import type { LastVoteProps } from './types';

/**
 * Sums up the vote that ended the game. Props: {@link LastVoteProps}.
 *
 * @example States
 * ```tsx
 * <LastVote players={room.players} result={stage.lastVote} />
 * ```
 */
export default function LastVote({ players, result }: LastVoteProps) {
  const { counts, eliminated, guess } = result;
  const player = eliminated && findPlayer({ players, id: eliminated.playerId });

  return (
    <>
      {player && (
        <p className={panel.text}>{locales.LAST_ELIMINATED(player.name)}</p>
      )}
      {guess && <GuessOutcome label={locales.LAST_GUESS} guess={guess} />}
      <div className={panel.slot}>
        <VoteTally players={players} counts={counts} />
      </div>
    </>
  );
}
