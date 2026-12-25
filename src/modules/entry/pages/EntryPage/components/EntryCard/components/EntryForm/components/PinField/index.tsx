import { Eye, EyeOff } from 'lucide-react';
import { useId, useState, type InvalidEvent } from 'react';
import IconButton from 'common/components/IconButton';
import field from 'common/styles/field.module.css';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import { PIN_FIELD_NAME } from 'modules/entry/pages/EntryPage/components/EntryCard/components/EntryForm/constants';
import { PIN_LENGTH, PIN_PATTERN } from './constants';
import styles from './styles.module.css';
import type { PinFieldProps } from './types';

/**
 * Asks for the PIN that guards a seat. Props: {@link PinFieldProps}.
 *
 * The value stays in the form, which reads it by `PIN_FIELD_NAME`. A malformed
 * PIN is explained at the field, which then takes the focus.
 *
 * @example States
 * ```tsx
 * <PinField isKnown={false} isDisabled={false} />
 * <PinField isDisabled={false} isKnown />
 * ```
 */
export default function PinField({ isKnown, isDisabled }: PinFieldProps) {
  const [isVisible, setIsVisible] = useState(false);
  const [isInvalid, setIsInvalid] = useState(false);
  const id = useId();
  const helpId = useId();
  const errorId = useId();
  const VisibilityIcon = isVisible ? EyeOff : Eye;

  /** Drops the explanation once the player types again. */
  const handleInput = () => setIsInvalid(false);
  /** Shows the PIN, or hides it again. */
  const handleVisibilityClick = () => setIsVisible(!isVisible);
  /** Explains a malformed PIN at the field, in place of the browser's bubble. */
  const handleInvalid = (event: InvalidEvent<HTMLInputElement>) => {
    event.preventDefault();
    event.currentTarget.focus();
    setIsInvalid(true);
  };

  return (
    <div>
      <label className={field.label} htmlFor={id}>
        {isKnown ? locales.KNOWN_PIN : locales.NEW_PIN}
      </label>
      <div className={styles.control}>
        <input
          className={styles.input}
          id={id}
          name={PIN_FIELD_NAME}
          type={isVisible ? 'text' : 'password'}
          inputMode="numeric"
          pattern={PIN_PATTERN}
          maxLength={PIN_LENGTH}
          disabled={isDisabled}
          autoComplete="off"
          aria-describedby={isInvalid ? `${helpId} ${errorId}` : helpId}
          aria-invalid={isInvalid}
          onInput={handleInput}
          onInvalid={handleInvalid}
          required
        />
        <IconButton
          className={styles.visibility}
          aria-label={isVisible ? locales.HIDE_PIN : locales.SHOW_PIN}
          disabled={isDisabled}
          onClick={handleVisibilityClick}
        >
          <VisibilityIcon size={20} aria-hidden="true" />
        </IconButton>
      </div>
      <p className={field.help} id={helpId}>
        {isKnown ? locales.KNOWN_PIN_HELP : locales.NEW_PIN_HELP}
      </p>
      {isInvalid && (
        <p className={field.error} id={errorId} role="alert">
          {locales.PIN_INVALID}
        </p>
      )}
    </div>
  );
}
