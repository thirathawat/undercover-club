import { useId, type ChangeEvent } from 'react';
import field from 'common/styles/field.module.css';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import { NAME_MAX_LENGTH } from './constants';
import type { NameFieldProps } from './types';

/**
 * Asks for the name friends will see. Props: {@link NameFieldProps}.
 *
 * @example States
 * ```tsx
 * <NameField value="Mint" isDisabled={false} onChange={setName} />
 * ```
 */
export default function NameField({
  value,
  isDisabled,
  onChange,
}: NameFieldProps) {
  const id = useId();

  /** Passes the typed name on. */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value);

  return (
    <div>
      <label className={field.label} htmlFor={id}>
        {locales.NICKNAME}
      </label>
      <input
        id={id}
        value={value}
        onChange={handleChange}
        placeholder={locales.NICKNAME_PLACEHOLDER}
        maxLength={NAME_MAX_LENGTH}
        disabled={isDisabled}
        autoComplete="nickname"
        required
      />
    </div>
  );
}
