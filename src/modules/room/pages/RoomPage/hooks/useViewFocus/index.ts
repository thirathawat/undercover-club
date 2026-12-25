import { useEffect, useRef } from 'react';
import { RoomView } from 'modules/room/pages/RoomPage/constants';
import { PANEL_TITLE_SELECTOR } from './constants';
import type { UseViewFocusParams } from './types';

/**
 * Moves the focus to the title of a newly opened view. Also moves it there when
 * the focus would otherwise be lost, because its stage ended or the control that
 * had it disappeared.
 *
 * Listens to focus moving anywhere on the page while mounted.
 *
 * @returns A stable ref for the element around the views, each of which has a
 * `data-panel` attribute with its `RoomView`
 *
 * @example
 * ```tsx
 * const viewsRef = useViewFocus({ view: RoomView.Play, stageId: 'stage-1' })
 * ```
 */
export default function useViewFocus({ view, stageId }: UseViewFocusParams) {
  const viewsRef = useRef<HTMLDivElement>(null);
  const previousRef = useRef<UseViewFocusParams>({ view, stageId });
  const lastFocusedRef = useRef<Element>(null);

  useEffect(() => {
    /** Remembers which control in the views has the focus, if any. */
    const rememberFocus = () => {
      const { activeElement } = document;
      lastFocusedRef.current = viewsRef.current?.contains(activeElement)
        ? activeElement
        : null;
    };
    /** Forgets a control the player left, unless it was removed or disabled. */
    const forgetLeftControl = () => {
      const control = lastFocusedRef.current;
      if (
        document.activeElement === document.body &&
        control?.isConnected &&
        !control.matches(':disabled')
      ) {
        lastFocusedRef.current = null;
      }
    };
    /** Waits to see what became of the control that lost the focus. */
    const handleFocusOut = () => {
      // NOTE: Chromium reports the focus leaving before the control is gone.
      queueMicrotask(forgetLeftControl);
    };
    document.addEventListener('focusin', rememberFocus);
    document.addEventListener('focusout', handleFocusOut);
    return () => {
      document.removeEventListener('focusin', rememberFocus);
      document.removeEventListener('focusout', handleFocusOut);
    };
  }, []);

  // NOTE: Runs after every render, since any of them can remove the control.
  useEffect(() => {
    const previous = previousRef.current;
    previousRef.current = { view, stageId };
    const panel = viewsRef.current?.querySelector(`[data-panel="${view}"]`);
    const { activeElement, body } = document;
    const hasViewChanged = previous.view !== view;
    const hasStageLostFocus =
      previous.stageId !== stageId &&
      view === RoomView.Play &&
      (activeElement === body || panel?.contains(activeElement));
    const hasControlDisappeared =
      activeElement === body && lastFocusedRef.current?.isConnected === false;

    if (hasViewChanged || hasStageLostFocus || hasControlDisappeared) {
      panel?.querySelector<HTMLElement>(PANEL_TITLE_SELECTOR)?.focus();
    }
  });

  return viewsRef;
}
