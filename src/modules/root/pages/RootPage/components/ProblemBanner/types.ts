import type { Ref } from 'react';
import type { Problem } from 'modules/connection/types';

/** Props of the problem banner. */
export interface ProblemBannerProps {
  problem: Problem;
  onDismiss: () => void;
  className?: string;
  /** The banner element, which can take the focus. */
  ref?: Ref<HTMLDivElement>;
}
