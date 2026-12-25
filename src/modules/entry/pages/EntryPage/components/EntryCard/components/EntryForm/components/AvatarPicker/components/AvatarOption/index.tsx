import { Check } from 'lucide-react';
import Avatar from 'common/components/Avatar';
import { CHOOSE_AVATAR } from 'modules/entry/pages/EntryPage/locales';
import styles from './styles.module.css';
import type { AvatarOptionProps } from './types';

/**
 * One avatar to choose. Props: {@link AvatarOptionProps}.
 *
 * @example States
 * ```tsx
 * <AvatarOption
 *   index={0}
 *   emoji="🦊"
 *   isSelected={false}
 *   onSelect={setAvatar}
 * />
 * <AvatarOption index={0} emoji="🦊" onSelect={setAvatar} isSelected />
 * ```
 */
export default function AvatarOption({
  index,
  emoji,
  isSelected,
  onSelect,
}: AvatarOptionProps) {
  /** Chooses this avatar. */
  const handleClick = () => onSelect(index);

  return (
    <button
      className={styles.option}
      type="button"
      aria-label={CHOOSE_AVATAR(emoji)}
      aria-pressed={isSelected}
      onClick={handleClick}
    >
      <Avatar index={index} />
      {isSelected && (
        <span className={styles.check}>
          <Check size={12} aria-hidden="true" />
        </span>
      )}
    </button>
  );
}
