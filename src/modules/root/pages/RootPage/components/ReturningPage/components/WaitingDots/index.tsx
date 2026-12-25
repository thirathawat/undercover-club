import styles from './styles.module.css';

/**
 * Three moving dots for a wait of unknown length.
 *
 * Hidden from assistive technology, so say what is awaited beside it.
 *
 * @example States
 * ```tsx
 * <WaitingDots />
 * ```
 */
export default function WaitingDots() {
  return (
    <span className={styles.dots} aria-hidden="true">
      <i />
      <i />
      <i />
    </span>
  );
}
