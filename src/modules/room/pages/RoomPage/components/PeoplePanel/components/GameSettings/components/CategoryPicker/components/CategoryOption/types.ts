import type { Category } from 'modules/connection/constants';

/** Props of one word pack to choose. */
export interface CategoryOptionProps {
  category: Category;
  isSelected: boolean;
  isDisabled: boolean;
  /** Called with `category`. */
  onSelect: (category: Category) => void;
}
