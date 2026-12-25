/** Props of the empty clue book. */
export interface EmptyHistoryProps {
  /** There are clues, but the filters hide them all. */
  isFiltered: boolean;
  onShowAll: () => void;
}
