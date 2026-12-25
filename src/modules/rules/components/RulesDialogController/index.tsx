import PopupRenderer from 'common/components/PopupRenderer';
import RulesDialog from 'modules/rules/components/RulesDialog';
import { RulesPopableKey } from 'modules/rules/keys';

/**
 * Shows the rules while they are open. Mount it once.
 *
 * @example States
 * ```tsx
 * <RulesDialogController />
 * ```
 */
export default function RulesDialogController() {
  return (
    <PopupRenderer
      popupKey={RulesPopableKey.RulesDialog}
      Component={RulesDialog}
    />
  );
}
