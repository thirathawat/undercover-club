import type { EntryMode } from 'modules/entry/pages/EntryPage/types';

/** Props of the switch between creating and joining. */
export interface EntryModeSwitchProps {
  mode: EntryMode;
  isDisabled: boolean;
  onChange: (mode: EntryMode) => void;
}
