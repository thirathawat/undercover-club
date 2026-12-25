import { useState } from 'react';
import usePageTitleFocus from 'common/hooks/usePageTitleFocus';
import { Phase, SecretKind } from 'modules/connection/constants';
import type { StageCommand } from 'modules/connection/types';
import RemovePlayerDialogController from 'modules/room/components/RemovePlayerDialogController';
import RoomContext from 'modules/room/contexts/RoomContext';
import HistoryPanel from './components/HistoryPanel';
import LobbySettingsLink from './components/LobbySettingsLink';
import PeoplePanel from './components/PeoplePanel';
import RoomHeading from './components/RoomHeading';
import RoomNavigation from './components/RoomNavigation';
import SecretCard from './components/SecretCard';
import ShareBar from './components/ShareBar';
import StageView from './components/StageView';
import { NO_WHITE_GUY, RoomView } from './constants';
import useViewFocus from './hooks/useViewFocus';
import { VIEW_ID_MAPPER } from './mappers';
import styles from './styles.module.css';
import type { RoomPageProps } from './types';

/**
 * The room from lobby to the end of a game. Props: {@link RoomPageProps}.
 *
 * A phone shows one view at a time; a wide screen shows the clues beside the
 * game. Commands carry the stage they were given on.
 *
 * @example States
 * ```tsx
 * <RoomPage
 *   room={room}
 *   isDisabled={false}
 *   shouldFocusTitle={false}
 *   onSend={send}
 * />
 * ```
 */
export default function RoomPage({
  room,
  isDisabled,
  shouldFocusTitle,
  onSend,
}: RoomPageProps) {
  const [view, setView] = useState(RoomView.Play);
  const { stageId, stage, self, settings } = room;
  const { secret } = self;
  const pageRef = usePageTitleFocus(shouldFocusTitle);
  const viewsRef = useViewFocus({ view, stageId });

  /** Sends a command together with the stage it was given on. */
  const sendCommand = (command: StageCommand) =>
    onSend({ ...command, stageId });
  /** Opens the players and settings. */
  const handleSettingsOpen = () => setView(RoomView.People);

  return (
    <RoomContext value={{ room, isDisabled, sendCommand }}>
      <div className={styles.page} ref={pageRef}>
        <div className={styles.heading}>
          <RoomHeading />
        </div>
        <div className={styles.share}>
          <ShareBar code={room.code} />
        </div>
        <div className={styles.views} ref={viewsRef} data-view={view}>
          <div
            className={styles.play}
            id={VIEW_ID_MAPPER[RoomView.Play]}
            data-panel={RoomView.Play}
          >
            {view === RoomView.Play &&
              stage.phase !== Phase.Finished &&
              secret.kind !== SecretKind.None && (
                <SecretCard
                  key={`secret/${stageId}`}
                  secret={secret}
                  isNeutral={settings.whiteGuys > NO_WHITE_GUY}
                />
              )}
            <StageView key={stageId} />
            {stage.phase === Phase.Lobby && (
              <LobbySettingsLink
                settings={settings}
                onClick={handleSettingsOpen}
              />
            )}
          </div>
          <div
            className={styles.history}
            id={VIEW_ID_MAPPER[RoomView.History]}
            data-panel={RoomView.History}
          >
            <HistoryPanel />
          </div>
          <div
            className={styles.people}
            id={VIEW_ID_MAPPER[RoomView.People]}
            data-panel={RoomView.People}
          >
            <PeoplePanel />
          </div>
        </div>
        <div className={styles.navigation}>
          <RoomNavigation
            view={view}
            clueCount={room.history.length}
            onChange={setView}
          />
        </div>
        <RemovePlayerDialogController />
      </div>
    </RoomContext>
  );
}
