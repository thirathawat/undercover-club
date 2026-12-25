import { NotebookPen } from 'lucide-react';
import Button from 'common/components/Button';
import * as locales from 'modules/room/locales/history';
import styles from './styles.module.css';
import type { EmptyHistoryProps } from './types';

/**
 * Explains why the book shows no clue. Props: {@link EmptyHistoryProps}.
 *
 * @example States
 * ```tsx
 * <EmptyHistory isFiltered={false} onShowAll={handleShowAll} />
 * <EmptyHistory onShowAll={handleShowAll} isFiltered />
 * ```
 */
export default function EmptyHistory({
  isFiltered,
  onShowAll,
}: EmptyHistoryProps) {
  return (
    <div className={styles.empty}>
      <NotebookPen size={40} strokeWidth={1.5} aria-hidden="true" />
      <h3>{isFiltered ? locales.NO_MATCH : locales.EMPTY}</h3>
      <p>
        {isFiltered ? locales.NO_MATCH_DESCRIPTION : locales.EMPTY_DESCRIPTION}
      </p>
      {isFiltered && (
        <Button variant="secondary" onClick={onShowAll}>
          {locales.SHOW_ALL}
        </Button>
      )}
    </div>
  );
}
