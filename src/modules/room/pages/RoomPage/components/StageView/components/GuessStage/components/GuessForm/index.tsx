import { useRef, useState, type SyntheticEvent } from 'react';
import { flushSync } from 'react-dom';
import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import AnswerField from 'modules/room/pages/RoomPage/components/StageView/components/AnswerField';
import * as locales from 'modules/room/locales/guess';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import GuessReview from './components/GuessReview';

/**
 * Lets the White Guy type a guess and review it before it is sent.
 *
 * The focus follows between the field and the confirm button.
 *
 * @example States
 * ```tsx
 * <GuessForm />
 * ```
 */
export default function GuessForm() {
  const { isDisabled, sendCommand } = useRoomContext();
  const [draft, setDraft] = useState('');
  const [isReviewing, setIsReviewing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);
  const guess = draft.trim();

  /** Swaps the field for the review. */
  const showReview = () => setIsReviewing(true);
  /** Swaps the review back for the field. */
  const showField = () => setIsReviewing(false);
  /** Shows the guess once more, with the focus on confirming it. */
  const handleReview = (event: SyntheticEvent) => {
    event.preventDefault();
    flushSync(showReview);
    confirmRef.current?.focus();
  };
  /** Returns to the typed text, with the focus on it. */
  const handleEdit = () => {
    flushSync(showField);
    inputRef.current?.focus();
  };
  /** Sends the guess for good. */
  const handleConfirm = () =>
    sendCommand({ type: RequestType.GuessWord, text: guess });

  if (isReviewing) {
    return (
      <GuessReview
        confirmRef={confirmRef}
        guess={guess}
        isDisabled={isDisabled}
        onEdit={handleEdit}
        onConfirm={handleConfirm}
      />
    );
  }
  return (
    <form className={panel.form} onSubmit={handleReview}>
      <AnswerField
        ref={inputRef}
        label={locales.LABEL}
        placeholder={locales.PLACEHOLDER}
        value={draft}
        isDisabled={isDisabled}
        onChange={setDraft}
      />
      <Button
        className={`${panel.action} ${panel.spaced}`}
        type="submit"
        disabled={isDisabled || !guess}
      >
        {locales.REVIEW}
      </Button>
    </form>
  );
}
