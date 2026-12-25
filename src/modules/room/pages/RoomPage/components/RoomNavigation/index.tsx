import { Gamepad2, NotebookPen, Users } from 'lucide-react';
import { RoomView } from 'modules/room/pages/RoomPage/constants';
import * as locales from 'modules/room/locales/room';
import NavigationItem from './components/NavigationItem';
import styles from './styles.module.css';
import type { RoomNavigationProps } from './types';

/**
 * Switches between the game, the clues and the players.
 * Props: {@link RoomNavigationProps}.
 *
 * @example States
 * ```tsx
 * <RoomNavigation view={RoomView.Play} clueCount={3} onChange={setView} />
 * ```
 */
export default function RoomNavigation({
  view,
  clueCount,
  onChange,
}: RoomNavigationProps) {
  return (
    <nav className={styles.navigation} aria-label={locales.NAVIGATION}>
      <NavigationItem
        view={RoomView.Play}
        icon={Gamepad2}
        label={locales.PLAY_VIEW}
        isCurrent={view === RoomView.Play}
        onSelect={onChange}
      />
      <NavigationItem
        view={RoomView.History}
        icon={NotebookPen}
        label={locales.HISTORY_VIEW}
        badge={clueCount}
        isCurrent={view === RoomView.History}
        onSelect={onChange}
      />
      <NavigationItem
        view={RoomView.People}
        icon={Users}
        label={locales.PEOPLE_VIEW}
        isCurrent={view === RoomView.People}
        onSelect={onChange}
      />
    </nav>
  );
}
