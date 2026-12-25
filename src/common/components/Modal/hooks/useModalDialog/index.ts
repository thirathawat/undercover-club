import { useLayoutEffect, useRef } from 'react';
import type { UseModalDialogParams, UseModalDialogReturn } from './types';

/**
 * Opens a `dialog` element while the component is mounted and looks after the
 * keyboard focus: into the title on opening, back to the opener on closing.
 *
 * @returns The refs to place, both stable across renders
 *
 * @example
 * ```tsx
 * const { dialogRef, titleRef } = useModalDialog({ isBusy: false })
 * ```
 */
export default function useModalDialog({
  isBusy,
}: UseModalDialogParams): UseModalDialogReturn {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    const opener = document.activeElement;
    dialog?.showModal();
    return () => {
      dialog?.close();
      if (opener instanceof HTMLElement && opener.isConnected) {
        opener.focus();
      }
    };
  }, []);

  useLayoutEffect(() => {
    // NOTE: The pressed button is disabled while busy and would drop the focus.
    titleRef.current?.focus();
  }, [isBusy]);

  return { dialogRef, titleRef };
}
