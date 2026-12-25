import type { Problem } from 'modules/connection/types';

/** What decides whether the banner takes the focus. */
export interface UseProblemFocusParams {
  /** Name of the current page. */
  page: string;
  /** The problem on screen; a new object counts as a new problem. */
  problem?: Problem;
}
