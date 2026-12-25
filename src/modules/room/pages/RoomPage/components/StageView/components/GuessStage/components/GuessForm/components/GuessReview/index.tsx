import Button from 'common/components/Button';
import * as locales from 'modules/room/locales/guess';
import panel from 'modules/room/pages/RoomPage/styles/stagePanel.module.css';
import styles from './styles.module.css';
import type { GuessReviewProps } from './types';

/**
 * Shows the guess once more before it is final. Props: {@link GuessReviewProps}.
 *
 * @example States
 * ```tsx
 * <GuessReview
 *   confirmRef={confirmRef}
 *   guess="ชา"
 *   isDisabled={false}
 *   onEdit={handleEdit}
 *   onConfirm={handleConfirm}
 * />
 * ```
 */
export default function GuessReview({
  confirmRef,
  guess,
  isDisabled,
  onEdit,
  onConfirm,
}: GuessReviewProps) {
  return (
    <div className={styles.review}>
      <span>{locales.REVIEW_LABEL}</span>
      <strong>{locales.QUOTED(guess)}</strong>
      <p className={panel.text}>{locales.REVIEW_WARNING}</p>
      <div className={panel.choices}>
        <Button variant="secondary" disabled={isDisabled} onClick={onEdit}>
          {locales.EDIT}
        </Button>
        <Button ref={confirmRef} disabled={isDisabled} onClick={onConfirm}>
          {locales.CONFIRM}
        </Button>
      </div>
    </div>
  );
}
