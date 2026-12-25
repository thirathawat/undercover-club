import Avatar from 'common/components/Avatar';
import { AvatarSize } from 'common/components/Avatar/constants';
import type { Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import * as locales from 'modules/room/locales/guess';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import findPlayer from 'modules/room/utils/findPlayer';
import isViewerHost from 'modules/room/utils/isViewerHost';
import GuessForm from './components/GuessForm';
import SkipGuess from './components/SkipGuess';

/**
 * Gives an eliminated White Guy one guess while the others wait.
 * Props: {@link StageProps}.
 *
 * The host can skip a guesser who is disconnected.
 *
 * @example States
 * ```tsx
 * <GuessStage stage={stage} />
 * ```
 */
export default function GuessStage({ stage }: StageProps<Phase.Guess>) {
  const { room } = useRoomContext();
  const { players, self } = room;
  const { eliminated } = stage.result;
  const guesser =
    eliminated && findPlayer({ players, id: eliminated.playerId });
  if (!guesser) {
    return null;
  }
  const isGuesser = guesser.id === self.id;

  return (
    <section className={panel.panel}>
      <Avatar index={guesser.avatar} size={AvatarSize.Large} />
      <h2 className={panel.title} tabIndex={-1}>
        {isGuesser ? locales.YOUR_TITLE : locales.TITLE}
      </h2>
      <p className={panel.text}>
        {isGuesser
          ? locales.YOUR_DESCRIPTION
          : locales.DESCRIPTION(guesser.name)}
      </p>
      {isGuesser ? (
        <div className={panel.slot}>
          <GuessForm />
        </div>
      ) : (
        <span className={`${panel.waiting} ${panel.spaced}`}>
          {locales.WAITING}
        </span>
      )}
      {isViewerHost(room) && !guesser.connected && (
        <div className={panel.slot}>
          <SkipGuess guesserName={guesser.name} />
        </div>
      )}
    </section>
  );
}
