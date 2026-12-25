import { X } from 'lucide-react';
import Banner from 'common/components/Banner';
import { BannerTone } from 'common/components/Banner/constants';
import IconButton from 'common/components/IconButton';
import * as locales from 'modules/root/pages/RootPage/locales';
import getProblemText from './utils/getProblemText';
import type { ProblemBannerProps } from './types';

/**
 * Explains what went wrong until the player dismisses it.
 * Props: {@link ProblemBannerProps}.
 *
 * @example States
 * ```tsx
 * <ProblemBanner
 *   problem={{ code: RefusalCode.NameTaken }}
 *   onDismiss={handleDismiss}
 * />
 * ```
 */
export default function ProblemBanner({
  className,
  ref,
  problem,
  onDismiss,
}: ProblemBannerProps) {
  return (
    <Banner
      className={className}
      ref={ref}
      tone={BannerTone.Error}
      tabIndex={-1}
    >
      <span>{getProblemText(problem)}</span>
      <IconButton aria-label={locales.DISMISS_PROBLEM} onClick={onDismiss}>
        <X size={17} aria-hidden="true" />
      </IconButton>
    </Banner>
  );
}
