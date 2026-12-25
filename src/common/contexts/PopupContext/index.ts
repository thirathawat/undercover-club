import { createContext, useContext } from 'react';
import type { PopupContextValue } from './types';

/**
 * Holds the popup on screen. `PopupProvider` supplies it.
 *
 * @example
 * ```tsx
 * <PopupContext value={{ openPopup, closePopup }}>...</PopupContext>
 * ```
 */
const PopupContext = createContext<PopupContextValue | undefined>(undefined);

export default PopupContext;

/**
 * Reads the popup state.
 *
 * @returns The value of the nearest provider
 * @throws When no `PopupProvider` is above the component
 *
 * @example
 * ```tsx
 * const { popup } = usePopupContext()
 * ```
 */
export function usePopupContext(): PopupContextValue {
  const context = useContext(PopupContext);
  if (!context) {
    throw new Error('popups need a PopupProvider above them');
  }
  return context;
}
