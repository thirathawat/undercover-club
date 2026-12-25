import { Check } from 'lucide-react';
import { CATEGORY_TEXT_MAPPER } from 'modules/room/pages/RoomPage/mappers';
import styles from './styles.module.css';
import type { CategoryOptionProps } from './types';

/**
 * One word pack to choose. Props: {@link CategoryOptionProps}.
 *
 * @example States
 * ```tsx
 * <CategoryOption
 *   category={Category.Food}
 *   isDisabled={false}
 *   onSelect={handleCategoryChange}
 *   isSelected
 * />
 * ```
 */
export default function CategoryOption({
  category,
  isSelected,
  isDisabled,
  onSelect,
}: CategoryOptionProps) {
  /** Chooses this word pack. */
  const handleClick = () => onSelect(category);

  return (
    <button
      className={styles.category}
      type="button"
      disabled={isDisabled}
      aria-pressed={isSelected}
      onClick={handleClick}
    >
      {isSelected && (
        <Check className={styles.check} size={17} aria-hidden="true" />
      )}
      {CATEGORY_TEXT_MAPPER[category]}
    </button>
  );
}
