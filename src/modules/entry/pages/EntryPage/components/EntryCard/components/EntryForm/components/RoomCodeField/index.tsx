import { useId, type ChangeEvent } from 'react';
import field from 'common/styles/field.module.css';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import { ROOM_CODE_LENGTH, ROOM_CODE_PATTERN } from './constants';
import styles from './styles.module.css';
import type { RoomCodeFieldProps } from './types';

/**
 * Asks for the code of the room to enter. Props: {@link RoomCodeFieldProps}.
 *
 * `onChange` receives the text in capitals, as codes are written.
 *
 * @example States
 * ```tsx
 * <RoomCodeField value="ABC234" isDisabled={false} onChange={setCode} />
 * ```
 */
export default function RoomCodeField({
  value,
  isDisabled,
  onChange,
}: RoomCodeFieldProps) {
  const id = useId();

  /** Passes the typed code on in capitals. */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value.toUpperCase());

  return (
    <div className={styles.codeField}>
      <label className={field.label} htmlFor={id}>
        {locales.ROOM_CODE}
      </label>
      <input
        className={styles.code}
        id={id}
        value={value}
        onChange={handleChange}
        placeholder={locales.ROOM_CODE_PLACEHOLDER}
        pattern={ROOM_CODE_PATTERN}
        maxLength={ROOM_CODE_LENGTH}
        disabled={isDisabled}
        autoComplete="off"
        autoCapitalize="characters"
        spellCheck={false}
        required
      />
    </div>
  );
}
