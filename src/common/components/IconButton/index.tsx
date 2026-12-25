import styles from './styles.module.css';
import type { IconButtonProps } from './types';

/**
 * Round button that shows only an icon. Props: {@link IconButtonProps}.
 *
 * @example States
 * ```tsx
 * <IconButton aria-label="Close" onClick={handleClose}><X /></IconButton>
 * <IconButton aria-label="Close" disabled><X /></IconButton>
 * ```
 */
export default function IconButton({
  className = '',
  ...props
}: IconButtonProps) {
  return (
    <button
      className={`${styles.button} ${className}`}
      type="button"
      {...props}
    />
  );
}
