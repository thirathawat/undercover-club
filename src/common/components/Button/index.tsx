import styles from './styles.module.css';
import type { ButtonProps } from './types';

/**
 * Button with a text label. Props: {@link ButtonProps}.
 *
 * It does not submit a form unless `type="submit"` is given.
 *
 * @example States
 * ```tsx
 * <Button onClick={handleStart}>Start</Button>
 * <Button variant="secondary">Edit</Button>
 * <Button variant="danger" disabled>Leave</Button>
 * <Button variant="text">Read the rules</Button>
 * ```
 */
export default function Button({
  className = '',
  variant = 'primary',
  type = 'button',
  ...props
}: ButtonProps) {
  return (
    <button
      className={`${styles.button} ${styles[variant]} ${className}`}
      type={type}
      {...props}
    />
  );
}
