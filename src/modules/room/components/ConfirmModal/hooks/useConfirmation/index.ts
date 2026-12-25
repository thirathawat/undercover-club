import { useState } from 'react';
import { ConfirmationStatus } from './constants';
import type { UseConfirmationParams, UseConfirmationReturn } from './types';

/**
 * Runs an action the player confirmed and tracks how it goes.
 *
 * @returns The progress and `confirm()`, which is new on every render
 *
 * @example
 * ```tsx
 * const { isPending, hasFailed, confirm } = useConfirmation({
 *   onConfirm: () => Promise.resolve(true),
 *   onClose: handleClose,
 * })
 * ```
 */
export default function useConfirmation({
  onConfirm,
  onClose,
}: UseConfirmationParams): UseConfirmationReturn {
  const [status, setStatus] = useState(ConfirmationStatus.Asking);

  /** Runs the action; the dialog closes only if it was carried out. */
  const confirm = async () => {
    setStatus(ConfirmationStatus.Pending);
    if (await onConfirm()) {
      onClose();
    } else {
      setStatus(ConfirmationStatus.Failed);
    }
  };

  return {
    isPending: status === ConfirmationStatus.Pending,
    hasFailed: status === ConfirmationStatus.Failed,
    confirm,
  };
}
