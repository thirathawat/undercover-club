import { usePopupContext } from 'common/contexts/PopupContext';

/**
 * Gives the function that shows a popup. Use it inside the popup's own
 * `use<Name>` hook, which types the props.
 *
 * @returns `openPopup()`, stable across renders
 *
 * @example
 * ```tsx
 * const openPopup = useOpenPopup()
 * openPopup({ popupKey: 'rules.rules-dialog', componentProps: {} })
 * ```
 */
export default function useOpenPopup() {
  return usePopupContext().openPopup;
}
