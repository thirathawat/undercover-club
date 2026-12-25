import hidden from 'common/styles/visuallyHidden.module.css';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import { ROOM_TITLE } from 'modules/room/locales/room';
import { PHASE_TEXT_MAPPER } from 'modules/room/pages/RoomPage/mappers';
import styles from './styles.module.css';
import describeGame from './utils/describeGame';
import describeProgress from './utils/describeProgress';

/**
 * Title of the room with the game, round and phase, read from the
 * `RoomContext`.
 *
 * Changes of the phase, speaker and vote count are announced.
 *
 * @example States
 * ```tsx
 * <RoomHeading />
 * ```
 */
export default function RoomHeading() {
  const { room } = useRoomContext();

  return (
    <div className={styles.heading}>
      <div>
        <h1 tabIndex={-1}>{ROOM_TITLE}</h1>
        <p>{describeGame(room)}</p>
      </div>
      <span className={styles.phase} aria-hidden="true">
        {PHASE_TEXT_MAPPER[room.stage.phase]}
      </span>
      <span className={hidden.visuallyHidden} role="status">
        {describeProgress(room)}
      </span>
    </div>
  );
}
