import { ROUND } from 'modules/room/locales/history';
import { GAME } from 'modules/room/locales/room';
import HistoryEntryItem from './components/HistoryEntryItem';
import styles from './styles.module.css';
import type { HistoryRoundProps } from './types';

/**
 * The clues of one round under their heading. Props: {@link HistoryRoundProps}.
 *
 * @example States
 * ```tsx
 * <HistoryRound game={1} round={2} entries={entries} viewerId="p1" />
 * ```
 */
export default function HistoryRound({
  game,
  round,
  entries,
  viewerId,
}: HistoryRoundProps) {
  return (
    <section>
      <h3 className={styles.title}>
        {GAME(game)} <span>{ROUND(round)}</span>
      </h3>
      <ol className={styles.entries}>
        {entries.map((entry) => (
          <HistoryEntryItem
            key={entry.id}
            entry={entry}
            isOwn={entry.playerId === viewerId}
          />
        ))}
      </ol>
    </section>
  );
}
