import { useEffect, useRef } from 'react';
import type { UseProblemFocusParams } from './types';

/**
 * Moves the keyboard focus to the banner for each new problem, unless a dialog
 * is open and holds the keyboard. A page that opens under a problem does not
 * keep the focus either.
 *
 * Call it above the pages: effects of a parent run last, so the banner wins
 * over a page that focuses its title at the same time.
 *
 * @returns A stable ref for the banner
 *
 * @example
 * ```tsx
 * const bannerRef = useProblemFocus({ problem, page: 'door' })
 * ```
 */
export default function useProblemFocus({
  problem,
  page,
}: UseProblemFocusParams) {
  const bannerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (problem && !document.querySelector('dialog[open]')) {
      bannerRef.current?.focus();
    }
  }, [problem, page]);

  return bannerRef;
}
