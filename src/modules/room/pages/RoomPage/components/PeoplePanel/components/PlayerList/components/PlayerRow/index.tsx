import { Crown, UserRoundMinus } from 'lucide-react';
import Avatar from 'common/components/Avatar';
import IconButton from 'common/components/IconButton';
import { Phase } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import { REMOVE } from 'modules/room/locales/people';
import { HOST, YOU } from 'modules/room/locales/room';
import panel from 'modules/room/pages/RoomPage/styles/panel.module.css';
import canRemovePlayer from 'modules/room/utils/canRemovePlayer';
import styles from './styles.module.css';
import type { PlayerRowProps } from './types';
import getPlayerStatus from './utils/getPlayerStatus';

/**
 * One player with their status. Props: {@link PlayerRowProps}.
 *
 * The remove button shows only when the viewer may remove this player. Reads the
 * room from the `RoomContext`.
 *
 * @example States
 * ```tsx
 * <PlayerRow player={player} onRemove={handleRemove} />
 * ```
 */
export default function PlayerRow({ player, onRemove }: PlayerRowProps) {
  const { room, isDisabled } = useRoomContext();
  const { stage } = room;
  const { id, name, avatar, alive } = player;
  const isSpeaking = stage.phase === Phase.Clue && stage.speakerId === id;

  /** Asks to remove this player. */
  const handleRemoveClick = () => onRemove(id);

  return (
    <li className={styles.player} data-alive={alive}>
      <Avatar className={styles.avatar} index={avatar} />
      <div className={styles.info}>
        <strong>
          {name}
          {id === room.self.id && <span className={panel.you}>{YOU}</span>}
          {id === room.hostId && (
            <Crown size={15} role="img" aria-label={HOST} />
          )}
        </strong>
        <span className={styles.status} data-speaking={isSpeaking}>
          {getPlayerStatus({ room, player })}
        </span>
      </div>
      {canRemovePlayer({ room, player }) && (
        <IconButton
          className={styles.remove}
          aria-label={REMOVE(name)}
          disabled={isDisabled}
          onClick={handleRemoveClick}
        >
          <UserRoundMinus size={20} aria-hidden="true" />
        </IconButton>
      )}
    </li>
  );
}
