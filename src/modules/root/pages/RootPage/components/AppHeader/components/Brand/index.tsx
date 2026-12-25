import { Eye } from 'lucide-react';
import * as locales from 'modules/root/pages/RootPage/locales';
import styles from './styles.module.css';

/**
 * Logo and name of the game.
 *
 * @example States
 * ```tsx
 * <Brand />
 * ```
 */
export default function Brand() {
  return (
    <div className={styles.brand}>
      <span className={styles.icon}>
        <Eye size={24} strokeWidth={2.5} aria-hidden="true" />
      </span>
      <span>{locales.BRAND_NAME}</span>
    </div>
  );
}
