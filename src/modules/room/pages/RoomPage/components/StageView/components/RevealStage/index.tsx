import { Check, LockKeyhole } from 'lucide-react';
import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import { NO_WHITE_GUY } from 'modules/room/pages/RoomPage/constants';
import * as locales from 'modules/room/locales/reveal';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import getViewer from 'modules/room/utils/getViewer';
import { NEUTRAL_WORDING, WORD_WORDING } from './constants';

/**
 * Waits until everyone has read their secret.
 *
 * @example States
 * ```tsx
 * <RevealStage />
 * ```
 */
export default function RevealStage() {
  const { room, isDisabled, sendCommand } = useRoomContext();
  const { players, settings } = room;
  const { ready } = getViewer(room);
  // NOTE: Wording about "a word" would tell a White Guy apart.
  const wording =
    settings.whiteGuys > NO_WHITE_GUY ? NEUTRAL_WORDING : WORD_WORDING;
  const readers = players.filter((player) => player.alive);
  const done = readers.filter((player) => player.ready).length;

  /** Tells the room that the player has read their secret. */
  const handleConfirm = () => sendCommand({ type: RequestType.ConfirmSecret });

  return (
    <section className={panel.panel}>
      <span className={panel.symbol}>
        <LockKeyhole size={36} strokeWidth={1.5} aria-hidden="true" />
      </span>
      <h2 className={panel.title} tabIndex={-1}>
        {wording.title}
      </h2>
      <p className={panel.text}>
        {ready ? wording.readyDescription : wording.description}
      </p>
      <div className={panel.progress} role="status">
        {locales.PROGRESS({ done, total: readers.length })}
      </div>
      <Button
        className={`${panel.action} ${panel.spaced}`}
        disabled={isDisabled || ready}
        onClick={handleConfirm}
      >
        <Check size={18} aria-hidden="true" />
        {ready ? locales.WAITING : wording.confirm}
      </Button>
    </section>
  );
}
