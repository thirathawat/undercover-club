import { createContext, useContext } from 'react';
import type { GameConnectionContextValue } from './types';

/**
 * Carries the player's one connection to the screens.
 *
 * @example
 * ```tsx
 * <GameConnectionContext value={connection}>...</GameConnectionContext>
 * ```
 */
const GameConnectionContext = createContext<
  GameConnectionContextValue | undefined
>(undefined);

export default GameConnectionContext;

/**
 * Gives the connection, to send requests with. Read its state with
 * `useGameState()` instead, which follows changes.
 *
 * @returns The connection, the same one on every render
 * @throws When no `GameConnectionContext` is above the component
 *
 * @example
 * ```tsx
 * const { send } = useGameConnectionContext()
 * ```
 */
export function useGameConnectionContext(): GameConnectionContextValue {
  const connection = useContext(GameConnectionContext);
  if (!connection) {
    throw new Error('the game needs a GameConnectionContext above it');
  }
  return connection;
}
