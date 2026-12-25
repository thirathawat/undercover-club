import { Category } from 'modules/connection/constants';
import { CATEGORY } from 'modules/room/locales/settings';
import CategoryOption from './components/CategoryOption';
import styles from './styles.module.css';
import type { CategoryPickerProps } from './types';

/**
 * Offers every word pack. Props: {@link CategoryPickerProps}.
 *
 * @example States
 * ```tsx
 * <CategoryPicker
 *   value={Category.Mix}
 *   isDisabled={false}
 *   onChange={handleCategoryChange}
 * />
 * ```
 */
export default function CategoryPicker({
  value,
  isDisabled,
  onChange,
}: CategoryPickerProps) {
  return (
    <div className={styles.categories} role="group" aria-label={CATEGORY}>
      {Object.values(Category).map((category) => (
        <CategoryOption
          key={category}
          category={category}
          isSelected={category === value}
          isDisabled={isDisabled}
          onSelect={onChange}
        />
      ))}
    </div>
  );
}
