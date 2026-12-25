import Banner from 'common/components/Banner';
import { BannerTone } from 'common/components/Banner/constants';
import { PlaceKind } from 'modules/connection/constants';
import { useGameConnectionContext } from 'modules/connection/contexts/GameConnectionContext';
import useGameState from 'modules/connection/hooks/useGameState';
import EntryPage from 'modules/entry/pages/EntryPage';
import LeaveDialogController from 'modules/room/components/LeaveDialogController';
import RoomPage from 'modules/room/pages/RoomPage';
import RulesDialogController from 'modules/rules/components/RulesDialogController';
import AppHeader from './components/AppHeader';
import ProblemBanner from './components/ProblemBanner';
import ReturningPage from './components/ReturningPage';
import { MAIN_CONTENT_ID } from './constants';
import useHasPageChanged from './hooks/useHasPageChanged';
import useProblemFocus from './hooks/useProblemFocus';
import * as locales from './locales';
import styles from './styles.module.css';

/**
 * Frame of the app. It shows the page for the place the player is at, the
 * trouble that affects every page and the dialogs that open from anywhere.
 *
 * @example States
 * ```tsx
 * <RootPage />
 * ```
 */
export default function RootPage() {
  const { send, dismissProblem } = useGameConnectionContext();
  const { place, isBusy, problem } = useGameState();
  const room = place.at === PlaceKind.Room ? place.room : undefined;
  const page = room?.code ?? place.at;
  const hasPageChanged = useHasPageChanged(page);
  const bannerRef = useProblemFocus({ problem, page });

  return (
    <div className={styles.shell}>
      <a className={styles.skipLink} href={`#${MAIN_CONTENT_ID}`}>
        {locales.SKIP_TO_CONTENT}
      </a>
      <AppHeader place={place} />
      <p className={styles.progress} role="status">
        {isBusy && room && locales.UPDATING_GAME}
      </p>
      {problem && (
        <ProblemBanner
          className={styles.banner}
          ref={bannerRef}
          problem={problem}
          onDismiss={dismissProblem}
        />
      )}
      {place.at === PlaceKind.Room && !place.isOnline && (
        <Banner className={styles.banner} tone={BannerTone.Notice}>
          {locales.OFFLINE}
        </Banner>
      )}
      <main id={MAIN_CONTENT_ID}>
        {place.at === PlaceKind.Returning && <ReturningPage />}
        {place.at === PlaceKind.Door && (
          <EntryPage
            isOnline={place.isOnline}
            isBusy={isBusy}
            shouldFocusTitle={hasPageChanged}
            onEnter={send}
          />
        )}
        {place.at === PlaceKind.Room && (
          <RoomPage
            key={place.room.code}
            room={place.room}
            isDisabled={isBusy || !place.isOnline}
            shouldFocusTitle={hasPageChanged}
            onSend={send}
          />
        )}
      </main>
      {room && <LeaveDialogController key={`${room.code}/${room.self.id}`} />}
      <RulesDialogController />
    </div>
  );
}
