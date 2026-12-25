import type { Ref } from 'react';

/** Props of the last look at a guess. */
export interface GuessReviewProps {
  guess: string;
  isDisabled: boolean;
  onEdit: () => void;
  onConfirm: () => void;
  /** Gives access to the confirm button, to focus it. */
  confirmRef: Ref<HTMLButtonElement>;
}
