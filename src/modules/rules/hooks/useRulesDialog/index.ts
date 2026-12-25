import useClosePopup from 'common/hooks/useClosePopup';
import useOpenPopup from 'common/hooks/useOpenPopup';
import { RulesPopableKey } from 'modules/rules/keys';
import type { UseRulesDialogReturn } from './types';

/**
 * Opens and closes the rules of the game.
 *
 * @returns `openRulesDialog()` and `closeRulesDialog()`, new on every render
 *
 * @example
 * ```tsx
 * const { openRulesDialog } = useRulesDialog()
 * ```
 */
export default function useRulesDialog(): UseRulesDialogReturn {
  const openPopup = useOpenPopup();
  const closePopup = useClosePopup();

  /** Shows the player how to play. */
  const openRulesDialog = () =>
    openPopup({ popupKey: RulesPopableKey.RulesDialog, componentProps: {} });
  /** Returns the player to what they were doing. */
  const closeRulesDialog = () => closePopup(RulesPopableKey.RulesDialog);

  return { openRulesDialog, closeRulesDialog };
}
