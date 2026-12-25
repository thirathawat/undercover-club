import { useRef } from 'react';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import useRemovePlayerDialog from 'modules/room/hooks/useRemovePlayerDialog';
import * as locales from 'modules/room/locales/people';
import panel from 'modules/room/pages/RoomPage/styles/panel.module.css';
import PlayerRow from './components/PlayerRow';
import styles from './styles.module.css';

/**
 * Everyone in the room and what they are doing, read from the `RoomContext`.
 *
 * The title takes the focus when a removed player's button disappears.
 *
 * @example States
 * ```tsx
 * <PlayerList />
 * ```
 */
export default function PlayerList() {
  const { room } = useRoomContext();
  const { players } = room;
  const { openRemovePlayerDialog } = useRemovePlayerDialog();
  const titleRef = useRef<HTMLHeadingElement>(null);

  /** Keeps the focus in the list when the removed player's button is gone. */
  const handleTargetGone = () => titleRef.current?.focus();
  /** Asks before removing a player. */
  const handleRemove = (playerId: string) =>
    openRemovePlayerDialog({ playerId, onTargetGone: handleTargetGone });

  return (
    <section className={panel.panel}>
      <div className={panel.header}>
        <h2 ref={titleRef} tabIndex={-1}>
          {locales.TITLE}
        </h2>
        <span className={panel.count}>{locales.COUNT(players.length)}</span>
      </div>
      <ul className={styles.players}>
        {players.map((player) => (
          <PlayerRow key={player.id} player={player} onRemove={handleRemove} />
        ))}
      </ul>
    </section>
  );
}
