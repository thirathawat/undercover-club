import { useEffect, useRef } from 'react';

/**
 * Moves the keyboard focus to the page's `h1` when the page appears.
 *
 * @param isEnabled - False for the first page, where the browser already
 * starts a reader at the top
 * @returns A stable ref for the page's root element
 *
 * @example
 * ```tsx
 * const pageRef = usePageTitleFocus(shouldFocusTitle)
 * return <div ref={pageRef}><h1 tabIndex={-1}>Room</h1></div>
 * ```
 */
export default function usePageTitleFocus(isEnabled: boolean) {
  const pageRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (isEnabled) {
      pageRef.current?.querySelector('h1')?.focus();
    }
  }, [isEnabled]);

  return pageRef;
}
