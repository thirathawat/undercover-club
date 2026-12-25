import Avatar from 'common/components/Avatar';
import { AvatarSize } from 'common/components/Avatar/constants';
import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import * as locales from 'modules/room/locales/clue';
import { TURN_OF } from 'modules/room/locales/room';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import findPlayer from 'modules/room/utils/findPlayer';
import getViewer from 'modules/room/utils/getViewer';
import isViewerHost from 'modules/room/utils/isViewerHost';
import ClueForm from './components/ClueForm';
import type { ClueStageProps } from './types';

/**
 * Shows whose turn it is and lets them give a clue. Props: {@link ClueStageProps}.
 *
 * The host can skip a speaker who is disconnected.
 *
 * @example States
 * ```tsx
 * <ClueStage stage={{ phase: Phase.Clue, speakerId: 'p1' }} />
 * ```
 */
export default function ClueStage({ stage }: ClueStageProps) {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const { players, self, round } = room;
  const speaker = findPlayer({ players, id: stage.speakerId });
  if (!speaker) {
    return null;
  }
  const isSpeaker = speaker.id === self.id;
  const listenerText = getViewer(room).alive
    ? locales.LISTEN_DESCRIPTION
    : locales.ELIMINATED_DESCRIPTION;

  /** Moves on without the disconnected speaker. */
  const handleSkip = () => sendCommand({ type: RequestType.SkipSpeaker });

  return (
    <section className={panel.panel}>
      <span className={panel.round} data-own-turn={isSpeaker}>
        {locales.ROUND(round)}
      </span>
      <Avatar index={speaker.avatar} size={AvatarSize.Large} />
      <h2 className={panel.title} tabIndex={-1}>
        {isSpeaker ? locales.YOUR_TURN : TURN_OF(speaker.name)}
      </h2>
      <p className={panel.text}>
        {isSpeaker ? locales.YOUR_TURN_DESCRIPTION : listenerText}
      </p>
      {isSpeaker ? (
        <div className={panel.slot}>
          <ClueForm />
        </div>
      ) : (
        <span className={`${panel.waiting} ${panel.spaced}`}>
          {speaker.connected ? locales.WAITING : locales.DISCONNECTED}
        </span>
      )}
      {isViewerHost(room) && !speaker.connected && (
        <Button
          className={`${panel.action} ${panel.spaced}`}
          variant="secondary"
          disabled={isDisabled}
          onClick={handleSkip}
        >
          {locales.SKIP}
        </Button>
      )}
    </section>
  );
}
