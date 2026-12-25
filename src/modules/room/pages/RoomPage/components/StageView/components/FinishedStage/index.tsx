import { Trophy } from 'lucide-react';
import { RequestType, type Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import HostAction from 'modules/room/pages/RoomPage/components/StageView/components/HostAction';
import * as locales from 'modules/room/locales/finished';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import LastVote from './components/LastVote';
import { WINNER_TEXT_MAPPER } from './mappers';
import styles from './styles.module.css';

/**
 * Names the winner and reveals both words. Props: {@link StageProps}.
 *
 * @example States
 * ```tsx
 * <FinishedStage stage={stage} />
 * ```
 */
export default function FinishedStage({ stage }: StageProps<Phase.Finished>) {
  const { room, sendCommand } = useRoomContext();
  const { winner, words, lastVote } = stage;
  const { title, description } = WINNER_TEXT_MAPPER[winner];
  const hasGuessedRight = lastVote?.guess?.correct;

  /** Opens another game in the same room. */
  const handlePlayAgain = () => sendCommand({ type: RequestType.PlayAgain });

  return (
    <section className={panel.panel}>
      <span className={`${panel.symbol} ${styles.trophy}`}>
        <Trophy size={40} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h2 className={panel.title} tabIndex={-1}>
        {title}
      </h2>
      <p className={panel.text}>
        {hasGuessedRight ? locales.WHITE_GUY_GUESSED : description}
      </p>
      <dl className={styles.words}>
        <div>
          <dt>{locales.CIVILIAN_WORD}</dt>
          <dd>{words.civilian}</dd>
        </div>
        <div>
          <dt>{locales.UNDERCOVER_WORD}</dt>
          <dd>{words.undercover}</dd>
        </div>
      </dl>
      {lastVote && <LastVote players={room.players} result={lastVote} />}
      <div className={panel.slot}>
        <HostAction
          label={locales.PLAY_AGAIN}
          waitingText={locales.WAITING}
          onClick={handlePlayAgain}
        />
      </div>
      <span className={panel.footnote}>{locales.NOTE}</span>
    </section>
  );
}
