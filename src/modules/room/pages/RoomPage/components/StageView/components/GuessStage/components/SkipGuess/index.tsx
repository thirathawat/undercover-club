import { useRef, useState } from 'react';
import { flushSync } from 'react-dom';
import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import { useRoomContext } from 'modules/room/contexts/RoomContext';
import * as locales from 'modules/room/locales/guess';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import styles from './styles.module.css';
import type { SkipGuessProps } from './types';

/**
 * Lets the host go on without the guess, after a second press.
 * Props: {@link SkipGuessProps}.
 *
 * The focus follows between the first button and the confirm button.
 *
 * @example States
 * ```tsx
 * <SkipGuess guesserName="Mint" />
 * ```
 */
export default function SkipGuess({ guesserName }: SkipGuessProps) {
  const { isDisabled, sendCommand } = useRoomContext();
  const [isConfirming, setIsConfirming] = useState(false);
  const skipRef = useRef<HTMLButtonElement>(null);
  const confirmRef = useRef<HTMLButtonElement>(null);

  /** Swaps the skip button for the confirmation. */
  const showConfirmation = () => setIsConfirming(true);
  /** Swaps the confirmation back for the skip button. */
  const hideConfirmation = () => setIsConfirming(false);
  /** Asks before skipping, with the focus on confirming. */
  const handleSkip = () => {
    flushSync(showConfirmation);
    confirmRef.current?.focus();
  };
  /** Keeps waiting, with the focus back on the skip button. */
  const handleCancel = () => {
    flushSync(hideConfirmation);
    skipRef.current?.focus();
  };
  /** Goes on without the guess. */
  const handleConfirm = () => sendCommand({ type: RequestType.SkipGuess });

  if (!isConfirming) {
    return (
      <Button
        className={panel.action}
        ref={skipRef}
        variant="secondary"
        disabled={isDisabled}
        onClick={handleSkip}
      >
        {locales.SKIP}
      </Button>
    );
  }
  return (
    <div className={styles.confirmation}>
      <p className={panel.text}>{locales.SKIP_WARNING(guesserName)}</p>
      <div className={panel.choices}>
        <Button
          variant="secondary"
          disabled={isDisabled}
          onClick={handleCancel}
        >
          {locales.CANCEL_SKIP}
        </Button>
        <Button
          ref={confirmRef}
          variant="danger"
          disabled={isDisabled}
          onClick={handleConfirm}
        >
          {locales.CONFIRM_SKIP}
        </Button>
      </div>
    </div>
  );
}
