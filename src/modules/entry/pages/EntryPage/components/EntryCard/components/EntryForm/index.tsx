import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { CONNECTING } from 'modules/entry/pages/EntryPage/locales';
import { SUBMIT_TEXT_MAPPER, SUBMITTING_TEXT_MAPPER } from './mappers';
import AvatarPicker from './components/AvatarPicker';
import NameField from './components/NameField';
import PinField from './components/PinField';
import RoomCodeField from './components/RoomCodeField';
import useEntryForm from './hooks/useEntryForm';
import styles from './styles.module.css';
import type { EntryFormProps } from './types';

/**
 * The fields that the chosen way in needs. Props: {@link EntryFormProps}.
 *
 * Changing the mode keeps the name, code and avatar and clears the PIN.
 *
 * @example States
 * ```tsx
 * <EntryForm
 *   mode={RequestType.Create}
 *   isBusy={false}
 *   onEnter={send}
 *   isOnline
 * />
 * <EntryForm
 *   mode={RequestType.Join}
 *   invitedCode="ABC234"
 *   isOnline={false}
 *   isBusy={false}
 *   onEnter={send}
 * />
 * ```
 */
export default function EntryForm({
  mode,
  invitedCode,
  isOnline,
  isBusy,
  onEnter,
}: EntryFormProps) {
  const { name, setName, code, setCode, avatar, setAvatar, handleSubmit } =
    useEntryForm({ mode, invitedCode, onEnter });
  const isRecovering = mode === RequestType.Recover;
  const submitText = isOnline ? SUBMIT_TEXT_MAPPER[mode] : CONNECTING;

  return (
    <form className={styles.form} onSubmit={handleSubmit}>
      <NameField value={name} isDisabled={isBusy} onChange={setName} />
      {mode !== RequestType.Create && (
        <RoomCodeField value={code} isDisabled={isBusy} onChange={setCode} />
      )}
      <PinField key={mode} isKnown={isRecovering} isDisabled={isBusy} />
      {!isRecovering && (
        <AvatarPicker value={avatar} isDisabled={isBusy} onChange={setAvatar} />
      )}
      <Button type="submit" disabled={!isOnline || isBusy}>
        {isBusy ? SUBMITTING_TEXT_MAPPER[mode] : submitText}
      </Button>
    </form>
  );
}
