import { useSyncExternalStore } from 'react';
import { useGameConnectionContext } from 'modules/connection/contexts/GameConnectionContext';
import type { UseGameStateReturn } from './types';

/**
 * Follows where the player is, whether a request runs and what went wrong.
 *
 * Subscribes to the connection while mounted.
 *
 * @returns The latest state, the same object until something changes
 *
 * @example
 * ```tsx
 * const { place, isBusy, problem } = useGameState()
 * ```
 */
export default function useGameState(): UseGameStateReturn {
  const { subscribe, getState } = useGameConnectionContext();
  return useSyncExternalStore(subscribe, getState);
}
