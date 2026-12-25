import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import { RequestType } from 'modules/connection/constants';
import type { EntryMode } from 'modules/entry/pages/EntryPage/types';
import type { UseEntryModeReturn } from './types';

/**
 * Keeps the chosen way in and moves the focus when the pressed button is
 * replaced by another one.
 *
 * @param invitedCode - Room code from an invitation link, which opens the join
 * form first
 * @returns The mode, its setters (new on every render) and the stable refs of
 * the elements that take the focus
 *
 * @example
 * ```tsx
 * const { mode, setMode, startRecovery } = useEntryMode('ABC234')
 * ```
 */
export default function useEntryMode(invitedCode?: string): UseEntryModeReturn {
  const [mode, setMode] = useState<EntryMode>(
    invitedCode ? RequestType.Join : RequestType.Create,
  );
  const recoveryTitleRef = useRef<HTMLHeadingElement>(null);
  const recoverButtonRef = useRef<HTMLButtonElement>(null);

  /** Opens the recovery form and moves the focus to its title. */
  const startRecovery = () => {
    flushSync(() => setMode(RequestType.Recover));
    recoveryTitleRef.current?.focus();
  };
  /** Goes back to joining and returns the focus to the recovery button. */
  const cancelRecovery = () => {
    flushSync(() => setMode(RequestType.Join));
    recoverButtonRef.current?.focus();
  };

  return {
    mode,
    setMode,
    startRecovery,
    cancelRecovery,
    recoveryTitleRef,
    recoverButtonRef,
  };
}
