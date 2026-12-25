import { AVATARS } from 'common/constants';
import { AvatarSize } from './constants';
import styles from './styles.module.css';
import type { AvatarProps } from './types';

/**
 * Picture that stands for a player. Props: {@link AvatarProps}.
 *
 * Hidden from assistive technology, so show the player's name beside it.
 *
 * @example States
 * ```tsx
 * <Avatar index={0} />
 * <Avatar index={3} size={AvatarSize.Large} />
 * ```
 */
export default function Avatar({
  className = '',
  index,
  size = AvatarSize.Medium,
  ...props
}: AvatarProps) {
  const sizeClass = size === AvatarSize.Large ? styles.large : '';

  return (
    <span
      className={`${styles.avatar} ${sizeClass} ${className}`}
      aria-hidden="true"
      {...props}
    >
      {AVATARS[index]}
    </span>
  );
}
