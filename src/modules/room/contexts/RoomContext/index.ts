import { createContext, useContext } from 'react';
import type { RoomContextValue } from './types';

/**
 * Carries the room to every part of its page.
 *
 * @example
 * ```tsx
 * <RoomContext value={{ room, isDisabled, sendCommand }}>...</RoomContext>
 * ```
 */
const RoomContext = createContext<RoomContextValue | undefined>(undefined);

export default RoomContext;

/**
 * Gives the room, whether nothing can be sent, and `sendCommand()`, which is
 * new on every render of the room page.
 *
 * @returns The value of the nearest `RoomContext`
 * @throws When no `RoomContext` is above the component
 *
 * @example
 * ```tsx
 * const { room, isDisabled, sendCommand } = useRoomContext()
 * ```
 */
export function useRoomContext(): RoomContextValue {
  const value = useContext(RoomContext);
  if (!value) {
    throw new Error('this part of the room needs a RoomContext above it');
  }
  return value;
}
