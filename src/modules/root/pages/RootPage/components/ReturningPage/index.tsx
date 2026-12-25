import * as locales from 'modules/root/pages/RootPage/locales';
import WaitingDots from './components/WaitingDots';
import styles from './styles.module.css';

/**
 * Stands in for the room while a saved seat is being taken back.
 *
 * @example States
 * ```tsx
 * <ReturningPage />
 * ```
 */
export default function ReturningPage() {
  return (
    <div className={styles.page}>
      <WaitingDots />
      <h1>{locales.RETURNING_TITLE}</h1>
      <p>{locales.RETURNING_DESCRIPTION}</p>
    </div>
  );
}
