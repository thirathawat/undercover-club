import useGameState from 'modules/connection/hooks/useGameState';
import type { UseLeaveDialogInfoReturn } from './types';

/**
 * Follows whether the player can leave the room now.
 *
 * @returns `isConfirmDisabled`, true while the server is out of reach or busy
 *
 * @example
 * ```tsx
 * const { isConfirmDisabled } = useLeaveDialogInfo()
 * ```
 */
export default function useLeaveDialogInfo(): UseLeaveDialogInfoReturn {
  const { place, isBusy } = useGameState();

  return { isConfirmDisabled: isBusy || !place.isOnline };
}
