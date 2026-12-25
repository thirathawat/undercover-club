import { ShieldCheck, Vote } from 'lucide-react';
import Button from 'common/components/Button';
import { RequestType, type Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import { NO_WHITE_GUY } from 'modules/room/pages/RoomPage/constants';
import * as locales from 'modules/room/locales/vote';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import getViewer from 'modules/room/utils/getViewer';
import isViewerHost from 'modules/room/utils/isViewerHost';
import Ballot from './components/Ballot';
import { MINIMUM_VOTES_TO_CLOSE } from './constants';
import styles from './styles.module.css';

/**
 * Lets living players vote and shows how many have. Props: {@link StageProps}.
 *
 * The host can close a vote that a disconnected player holds up.
 *
 * @example States
 * ```tsx
 * <VoteStage stage={stage} />
 * ```
 */
export default function VoteStage({ stage }: StageProps<Phase.Vote>) {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const { players, round, settings } = room;
  const { alive } = getViewer(room);
  const voters = players.filter((player) => player.alive);
  const isSomeoneAway = voters.some((player) => !player.connected);

  /** Counts the votes without waiting for disconnected players. */
  const handleClose = () => sendCommand({ type: RequestType.CloseVote });

  return (
    <section className={panel.panel}>
      <span className={panel.round}>{locales.ROUND(round)}</span>
      <span className={panel.symbol}>
        <Vote size={36} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h2 className={panel.title} tabIndex={-1}>
        {stage.runoff ? locales.RUNOFF_TITLE : locales.TITLE}
      </h2>
      <p className={panel.text}>
        {locales.DISCUSS}
        <br />
        {settings.whiteGuys > NO_WHITE_GUY
          ? locales.CHOOSE_WITH_WHITE_GUY
          : locales.CHOOSE}
      </p>
      <div className={panel.progress}>
        {locales.PROGRESS({ done: stage.cast, total: voters.length })}
      </div>
      {alive && !stage.selfVoted ? (
        <div className={panel.slot}>
          <Ballot stage={stage} />
        </div>
      ) : (
        <div className={styles.done}>
          <ShieldCheck size={24} aria-hidden="true" />
          <span>{alive ? locales.VOTED : locales.ELIMINATED}</span>
        </div>
      )}
      {isViewerHost(room) && isSomeoneAway && (
        <Button
          variant="text"
          disabled={isDisabled || stage.cast < MINIMUM_VOTES_TO_CLOSE}
          onClick={handleClose}
        >
          {locales.CLOSE}
        </Button>
      )}
    </section>
  );
}
