import type { Ref } from 'react';

/** Props of the text field for a clue or a guess. */
export interface AnswerFieldProps {
  label: string;
  placeholder: string;
  value: string;
  isDisabled: boolean;
  onChange: (value: string) => void;
  /** Gives access to the input, to focus it. */
  ref?: Ref<HTMLInputElement>;
}
