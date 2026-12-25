import { usePopupContext } from 'common/contexts/PopupContext';

/**
 * Gives the function that hides a popup. Use it inside the popup's own
 * `use<Name>` hook.
 *
 * @returns `closePopup()`, stable across renders
 *
 * @example
 * ```tsx
 * const closePopup = useClosePopup()
 * closePopup('rules.rules-dialog')
 * ```
 */
export default function useClosePopup() {
  return usePopupContext().closePopup;
}
