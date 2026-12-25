import usePageTitleFocus from 'common/hooks/usePageTitleFocus';
import getInvitedRoomCode from './utils/getInvitedRoomCode';
import EntryCard from './components/EntryCard';
import EntryIntro from './components/EntryIntro';
import { FOOTNOTE } from './locales';
import styles from './styles.module.css';
import type { EntryPageProps } from './types';

/**
 * The door: create a room, join one or take a seat back.
 * Props: {@link EntryPageProps}.
 *
 * @example States
 * ```tsx
 * <EntryPage
 *   isOnline
 *   isBusy={false}
 *   shouldFocusTitle={false}
 *   onEnter={send}
 * />
 * ```
 */
export default function EntryPage({
  isOnline,
  isBusy,
  shouldFocusTitle,
  onEnter,
}: EntryPageProps) {
  const pageRef = usePageTitleFocus(shouldFocusTitle);

  return (
    <div className={styles.page} ref={pageRef}>
      <EntryIntro />
      <EntryCard
        invitedCode={getInvitedRoomCode()}
        isOnline={isOnline}
        isBusy={isBusy}
        onEnter={onEnter}
      />
      <p className={styles.footnote}>{FOOTNOTE}</p>
    </div>
  );
}
