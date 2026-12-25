import type { Category } from 'modules/connection/constants';

/** Props of the word pack picker. */
export interface CategoryPickerProps {
  value: Category;
  isDisabled: boolean;
  onChange: (category: Category) => void;
}
