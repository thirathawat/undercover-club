import { useId, type ChangeEvent } from 'react';
import field from 'common/styles/field.module.css';
import { TEXT_MAX_LENGTH } from 'modules/room/pages/RoomPage/constants';
import { TEXT_LENGTH } from 'modules/room/locales/room';
import styles from './styles.module.css';
import type { AnswerFieldProps } from './types';

/**
 * Text field with a character count, for a clue or a guess.
 * Props: {@link AnswerFieldProps}.
 *
 * @example States
 * ```tsx
 * <AnswerField
 *   label="Your clue"
 *   placeholder="Seen in the morning"
 *   value=""
 *   isDisabled={false}
 *   onChange={setDraft}
 * />
 * ```
 */
export default function AnswerField({
  ref,
  label,
  placeholder,
  value,
  isDisabled,
  onChange,
}: AnswerFieldProps) {
  const inputId = useId();
  const lengthId = useId();

  /** Passes on what is in the field after each edit. */
  const handleChange = (event: ChangeEvent<HTMLInputElement>) =>
    onChange(event.target.value);

  return (
    <div className={styles.field}>
      <label className={field.label} htmlFor={inputId}>
        {label}
      </label>
      <input
        ref={ref}
        id={inputId}
        value={value}
        onChange={handleChange}
        placeholder={placeholder}
        maxLength={TEXT_MAX_LENGTH}
        disabled={isDisabled}
        autoComplete="off"
        aria-describedby={lengthId}
        required
      />
      <span className={styles.length} id={lengthId}>
        {TEXT_LENGTH(value.length)}
      </span>
    </div>
  );
}
