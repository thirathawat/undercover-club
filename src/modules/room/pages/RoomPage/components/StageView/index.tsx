import { Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import ClueStage from './components/ClueStage';
import FinishedStage from './components/FinishedStage';
import GuessStage from './components/GuessStage';
import LobbyStage from './components/LobbyStage';
import ResultStage from './components/ResultStage';
import RevealStage from './components/RevealStage';
import VoteStage from './components/VoteStage';

/**
 * Shows the view of the current phase.
 *
 * Give it the stage's ID as `key`, so nothing typed or chosen outlives a stage.
 *
 * @example States
 * ```tsx
 * <StageView key={room.stageId} />
 * ```
 */
export default function StageView() {
  const { room } = useRoomContext();
  const { stage } = room;

  switch (stage.phase) {
    case Phase.Lobby:
      return <LobbyStage />;
    case Phase.Reveal:
      return <RevealStage />;
    case Phase.Clue:
      return <ClueStage stage={stage} />;
    case Phase.Vote:
      return <VoteStage stage={stage} />;
    case Phase.Result:
      return <ResultStage stage={stage} />;
    case Phase.Guess:
      return <GuessStage stage={stage} />;
    case Phase.Finished:
      return <FinishedStage stage={stage} />;
  }
}
