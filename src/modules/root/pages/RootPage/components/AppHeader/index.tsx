import { HelpCircle } from 'lucide-react';
import Button from 'common/components/Button';
import hidden from 'common/styles/visuallyHidden.module.css';
import { PlaceKind } from 'modules/connection/constants';
import Brand from 'modules/root/pages/RootPage/components/AppHeader/components/Brand';
import LeaveButton from 'modules/root/pages/RootPage/components/AppHeader/components/LeaveButton';
import * as locales from 'modules/root/pages/RootPage/locales';
import useRulesDialog from 'modules/rules/hooks/useRulesDialog';
import getConnectionText from './utils/getConnectionText';
import styles from './styles.module.css';
import type { AppHeaderProps } from './types';

/**
 * Top bar with the connection state, the rules and, in a room, the way out.
 * Props: {@link AppHeaderProps}.
 *
 * @example States
 * ```tsx
 * <AppHeader place={{ at: PlaceKind.Door, isOnline: true }} />
 * <AppHeader place={{ at: PlaceKind.Returning, isOnline: false }} />
 * <AppHeader place={{ at: PlaceKind.Room, isOnline: false, room }} />
 * ```
 */
export default function AppHeader({ place }: AppHeaderProps) {
  const { openRulesDialog } = useRulesDialog();
  const { label, announcement } = getConnectionText(place);

  return (
    <header className={styles.header}>
      <Brand />
      <div className={styles.actions}>
        <span
          className={styles.connection}
          data-online={place.isOnline}
          aria-hidden="true"
        >
          <span className={styles.dot} />
          {label}
        </span>
        <span className={hidden.visuallyHidden} role="status">
          {announcement}
        </span>
        <Button
          variant="text"
          aria-label={locales.RULES}
          onClick={openRulesDialog}
        >
          <HelpCircle size={17} aria-hidden="true" />
          <span className={styles.rulesLabel}>{locales.RULES}</span>
        </Button>
        {place.at === PlaceKind.Room && <LeaveButton />}
      </div>
    </header>
  );
}
