import { useState } from 'react';
import Button from 'common/components/Button';
import { RequestType, type Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import * as locales from 'modules/room/locales/vote';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import type { StageProps } from 'modules/room/pages/RoomPage/types';
import findPlayer from 'modules/room/utils/findPlayer';
import CandidateOption from './components/CandidateOption';
import styles from './styles.module.css';

/**
 * Lets a voter choose a player and confirm. Props: {@link StageProps}.
 *
 * Voters cannot choose themselves. A chosen player who leaves is no longer
 * chosen.
 *
 * @example States
 * ```tsx
 * <Ballot stage={stage} />
 * ```
 */
export default function Ballot({ stage }: StageProps<Phase.Vote>) {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const [chosenId, setChosenId] = useState('');
  const candidates = room.players.filter(
    ({ id }) => id !== room.self.id && stage.candidates.includes(id),
  );
  const chosen = findPlayer({ players: candidates, id: chosenId });

  /** Casts the vote for the chosen player, if they are still a candidate. */
  const handleConfirm = () => {
    if (chosen) {
      sendCommand({ type: RequestType.CastVote, targetId: chosen.id });
    }
  };

  return (
    <>
      <div
        className={styles.candidates}
        role="group"
        aria-label={locales.CANDIDATES}
      >
        {candidates.map((player) => (
          <CandidateOption
            key={player.id}
            player={player}
            isChosen={player === chosen}
            isDisabled={isDisabled}
            onChoose={setChosenId}
          />
        ))}
      </div>
      <Button
        className={`${panel.action} ${panel.spaced}`}
        disabled={isDisabled || !chosen}
        onClick={handleConfirm}
      >
        {chosen ? locales.CONFIRM_PLAYER(chosen.name) : locales.CONFIRM}
      </Button>
      <span className={panel.footnote}>{locales.NOTE}</span>
    </>
  );
}
