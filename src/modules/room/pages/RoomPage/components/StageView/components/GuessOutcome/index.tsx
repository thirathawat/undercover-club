import * as locales from 'modules/room/locales/guess';
import styles from './styles.module.css';
import type { GuessOutcomeProps } from './types';

/**
 * Highlights what a White Guy guessed. Props: {@link GuessOutcomeProps}.
 *
 * @example States
 * ```tsx
 * <GuessOutcome label="Guessed" guess={{ text: 'tea', correct: true }} />
 * ```
 */
export default function GuessOutcome({ label, guess }: GuessOutcomeProps) {
  return (
    <div className={styles.outcome}>{locales.VERDICT({ label, ...guess })}</div>
  );
}
