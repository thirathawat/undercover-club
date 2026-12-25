import { RequestType, type Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import GuessOutcome from 'modules/room/pages/RoomPage/components/StageView/components/GuessOutcome';
import HostAction from 'modules/room/pages/RoomPage/components/StageView/components/HostAction';
import VoteTally from 'modules/room/pages/RoomPage/components/StageView/components/VoteTally';
import * as locales from 'modules/room/locales/result';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import EliminationResult from './components/EliminationResult';
import TieResult from './components/TieResult';
import hasRunoff from './utils/hasRunoff';

/**
 * Shows who was voted out, or a tie. Props: {@link StageProps}.
 *
 * @example States
 * ```tsx
 * <ResultStage stage={stage} />
 * ```
 */
export default function ResultStage({ stage }: StageProps<Phase.Result>) {
  const { room, sendCommand } = useRoomContext();
  const { players } = room;
  const { counts, eliminated, guess } = stage.result;
  const isRunoffNext = !eliminated && hasRunoff({ players, counts });

  /** Goes on to the next round or the runoff vote. */
  const handleContinue = () => sendCommand({ type: RequestType.Continue });

  return (
    <section className={panel.panel}>
      {eliminated ? (
        <EliminationResult players={players} eliminated={eliminated} />
      ) : (
        <TieResult isRunoffNext={isRunoffNext} />
      )}
      {guess && <GuessOutcome label={locales.GUESS} guess={guess} />}
      <div className={panel.slot}>
        <VoteTally players={players} counts={counts} />
      </div>
      <div className={panel.slot}>
        <HostAction
          label={isRunoffNext ? locales.RUNOFF : locales.NEXT_ROUND}
          waitingText={locales.WAITING}
          onClick={handleContinue}
        />
      </div>
    </section>
  );
}
