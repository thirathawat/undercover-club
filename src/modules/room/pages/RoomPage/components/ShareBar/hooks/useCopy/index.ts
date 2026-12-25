import { useEffect, useState } from 'react';
import { CopyStatus } from 'modules/room/pages/RoomPage/components/ShareBar/constants';
import { CONFIRMATION_MS } from './constants';
import type { UseCopyReturn } from './types';

/**
 * Copies a text and reports "copied" for a moment.
 *
 * @param text - What to copy
 * @returns The status and `copy()`, which is new on every render and never
 * rejects
 *
 * @example
 * ```tsx
 * const { status, copy } = useCopy('https://example.com/?room=ABC234')
 * ```
 */
export default function useCopy(text: string): UseCopyReturn {
  const [status, setStatus] = useState(CopyStatus.Idle);

  useEffect(() => {
    if (status !== CopyStatus.Copied) {
      return;
    }
    /** Takes "copied" off the screen. */
    const handleConfirmationEnd = () => setStatus(CopyStatus.Idle);
    const timer = setTimeout(handleConfirmationEnd, CONFIRMATION_MS);
    return () => clearTimeout(timer);
  }, [status]);

  /** Copies the text and reports how it went. */
  const copy = async () => {
    if (status === CopyStatus.Copying) {
      return;
    }
    setStatus(CopyStatus.Copying);
    try {
      await navigator.clipboard.writeText(text);
      setStatus(CopyStatus.Copied);
    } catch {
      setStatus(CopyStatus.Failed);
    }
  };

  return { status, copy };
}
