import { BannerTone } from './constants';
import styles from './styles.module.css';
import type { BannerProps } from './types';

/**
 * Message about the state of the app, announced when it appears.
 * Props: {@link BannerProps}.
 *
 * @example States
 * ```tsx
 * <Banner tone={BannerTone.Error}>Could not save</Banner>
 * <Banner tone={BannerTone.Notice}>Reconnecting</Banner>
 * ```
 */
export default function Banner({
  className = '',
  tone,
  ...props
}: BannerProps) {
  return (
    <div
      className={`${styles.banner} ${styles[tone]} ${className}`}
      role={tone === BannerTone.Error ? 'alert' : 'status'}
      {...props}
    />
  );
}
