import Avatar from 'common/components/Avatar';
import { SKIPPED } from 'modules/room/locales/history';
import { YOU } from 'modules/room/locales/room';
import panel from 'modules/room/pages/RoomPage/styles/panel.module.css';
import styles from './styles.module.css';
import type { HistoryEntryItemProps } from './types';

/**
 * One clue, or a note that the turn was skipped.
 * Props: {@link HistoryEntryItemProps}.
 *
 * @example States
 * ```tsx
 * <HistoryEntryItem entry={entry} isOwn={false} />
 * <HistoryEntryItem entry={{ ...entry, text: '', skipped: true }} isOwn />
 * ```
 */
export default function HistoryEntryItem({
  entry,
  isOwn,
}: HistoryEntryItemProps) {
  const { avatar, name, text, skipped } = entry;

  return (
    <li className={styles.entry}>
      <Avatar className={styles.avatar} index={avatar} />
      <div className={styles.content}>
        <strong>
          {name}
          {isOwn && <span className={panel.you}>{YOU}</span>}
        </strong>
        {skipped ? <p className={styles.skipped}>{SKIPPED}</p> : <p>{text}</p>}
      </div>
    </li>
  );
}
