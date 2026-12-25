import { Users } from 'lucide-react';
import Avatar from 'common/components/Avatar';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import HostAction from 'modules/room/pages/RoomPage/components/StageView/components/HostAction';
import * as locales from 'modules/room/locales/lobby';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import getMinimumPlayers from 'modules/room/utils/getMinimumPlayers';
import isViewerHost from 'modules/room/utils/isViewerHost';
import styles from './styles.module.css';

/**
 * Waits for friends until the host starts.
 *
 * Starting needs enough players, all of them connected.
 *
 * @example States
 * ```tsx
 * <LobbyStage />
 * ```
 */
export default function LobbyStage() {
  const { room, sendCommand } = useRoomContext();
  const { players, settings } = room;
  const isHost = isViewerHost(room);
  const count = players.length;
  const minimum = getMinimumPlayers(settings);
  const missing = Math.max(minimum - count, 0);
  const isEveryoneConnected = players.every(({ connected }) => connected);

  /** Deals the secrets and begins the game. */
  const handleStart = () => sendCommand({ type: RequestType.StartGame });

  return (
    <section className={panel.panel}>
      <span className={panel.symbol}>
        <Users size={36} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h2 className={panel.title} tabIndex={-1}>
        {missing ? locales.INVITE_TITLE : locales.READY_TITLE}
      </h2>
      <p className={panel.text}>
        {missing ? locales.MISSING(missing) : locales.READY_DESCRIPTION}
      </p>
      <div className={styles.avatars}>
        {players.map(({ id, avatar }) => (
          <Avatar className={styles.avatar} key={id} index={avatar} />
        ))}
      </div>
      <span className={panel.footnote}>
        {locales.COUNT({ count, minimum })}
      </span>
      <div className={panel.slot}>
        <HostAction
          isBlocked={missing > 0 || !isEveryoneConnected}
          label={locales.START}
          waitingText={locales.WAITING}
          onClick={handleStart}
        />
      </div>
      {!missing && !isEveryoneConnected && (
        <p className={`${panel.text} ${panel.footnote}`}>
          {isHost ? locales.HOST_DISCONNECTED : locales.GUEST_DISCONNECTED}
        </p>
      )}
    </section>
  );
}
