import { useId, useRef, useState } from 'react';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import * as locales from 'modules/room/locales/history';
import panel from 'modules/room/pages/RoomPage/styles/panel.module.css';
import EmptyHistory from './components/EmptyHistory';
import HistoryFilters from './components/HistoryFilters';
import HistoryRound from './components/HistoryRound';
import { SHOW_ALL_FILTER } from './constants';
import styles from './styles.module.css';
import filterHistory from './utils/filterHistory';
import groupByRound from './utils/groupByRound';

/**
 * The book of every clue given in this room, with filters. Reads the room from
 * the `RoomContext`.
 *
 * The title takes the focus when the button that shows all clues disappears.
 *
 * @example States
 * ```tsx
 * <HistoryPanel />
 * ```
 */
export default function HistoryPanel() {
  const { room } = useRoomContext();
  const { history, self } = room;
  const [filter, setFilter] = useState(SHOW_ALL_FILTER);
  const titleId = useId();
  const titleRef = useRef<HTMLHeadingElement>(null);
  const entries = filterHistory({ history, filter });
  const hasHistory = history.length > 0;

  /** Clears every filter. The pressed button goes, so the title gets the focus. */
  const handleShowAll = () => {
    setFilter(SHOW_ALL_FILTER);
    titleRef.current?.focus();
  };

  return (
    <section className={panel.panel} aria-labelledby={titleId}>
      <div className={panel.header}>
        <h2 ref={titleRef} id={titleId} tabIndex={-1}>
          {locales.TITLE}
        </h2>
        <span className={panel.count}>{locales.COUNT(history.length)}</span>
      </div>
      <p className={panel.description}>{locales.DESCRIPTION}</p>
      {hasHistory && (
        <div className={styles.filters}>
          <HistoryFilters
            history={history}
            filter={filter}
            onChange={setFilter}
          />
        </div>
      )}
      {entries.length > 0 ? (
        <>
          <div className={styles.rounds}>
            {groupByRound(entries).map(({ key, ...group }) => (
              <HistoryRound key={key} {...group} viewerId={self.id} />
            ))}
          </div>
          <p className={styles.note}>{locales.SUMMARY(entries.length)}</p>
        </>
      ) : (
        <EmptyHistory isFiltered={hasHistory} onShowAll={handleShowAll} />
      )}
    </section>
  );
}
