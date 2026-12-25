import { KeyRound, Plus } from 'lucide-react';
import { RequestType } from 'modules/connection/constants';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import styles from './styles.module.css';
import type { EntryModeSwitchProps } from './types';

/**
 * Switches between creating a room and joining a friend's.
 * Props: {@link EntryModeSwitchProps}.
 *
 * Recovering a seat counts as joining here.
 *
 * @example States
 * ```tsx
 * <EntryModeSwitch
 *   mode={RequestType.Create}
 *   isDisabled={false}
 *   onChange={setMode}
 * />
 * ```
 */
export default function EntryModeSwitch({
  mode,
  isDisabled,
  onChange,
}: EntryModeSwitchProps) {
  const isCreating = mode === RequestType.Create;

  /** Shows the form for creating a room. */
  const handleCreateClick = () => onChange(RequestType.Create);
  /** Shows the form for joining a friend's room. */
  const handleJoinClick = () => onChange(RequestType.Join);

  return (
    <div className={styles.switch} role="group" aria-label={locales.METHOD}>
      <button
        type="button"
        disabled={isDisabled}
        aria-pressed={isCreating}
        onClick={handleCreateClick}
      >
        <Plus size={18} aria-hidden="true" /> {locales.CREATE_ROOM}
      </button>
      <button
        type="button"
        disabled={isDisabled}
        aria-pressed={!isCreating}
        onClick={handleJoinClick}
      >
        <KeyRound size={18} aria-hidden="true" /> {locales.JOIN_FRIEND}
      </button>
    </div>
  );
}
