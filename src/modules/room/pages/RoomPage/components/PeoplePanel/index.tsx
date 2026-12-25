import { Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import GameSettings from './components/GameSettings';
import PlayerList from './components/PlayerList';

/**
 * The players and, before a game, its settings. Reads the room from the
 * `RoomContext`.
 *
 * @example States
 * ```tsx
 * <PeoplePanel />
 * ```
 */
export default function PeoplePanel() {
  const { room } = useRoomContext();

  return (
    <>
      <PlayerList />
      {room.stage.phase === Phase.Lobby && <GameSettings />}
    </>
  );
}
