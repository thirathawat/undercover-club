import { Minus, Plus } from 'lucide-react';
import IconButton from 'common/components/IconButton';
import {
  FEWER_UNDERCOVERS,
  MORE_UNDERCOVERS,
} from 'modules/room/locales/settings';
import {
  FEWEST_UNDERCOVERS,
  MOST_UNDERCOVERS,
  UNDERCOVER_STEP,
} from './constants';
import styles from './styles.module.css';
import type { UndercoverStepperProps } from './types';

/**
 * Counts the Undercover players up and down within the allowed range.
 * Props: {@link UndercoverStepperProps}.
 *
 * @example States
 * ```tsx
 * <UndercoverStepper
 *   value={1}
 *   isDisabled={false}
 *   onChange={handleUndercoversChange}
 * />
 * ```
 */
export default function UndercoverStepper({
  value,
  isDisabled,
  onChange,
}: UndercoverStepperProps) {
  /** Takes one Undercover away. */
  const handleFewer = () => onChange(value - UNDERCOVER_STEP);
  /** Adds one Undercover. */
  const handleMore = () => onChange(value + UNDERCOVER_STEP);

  return (
    <div className={styles.stepper}>
      <IconButton
        aria-label={FEWER_UNDERCOVERS}
        disabled={isDisabled || value <= FEWEST_UNDERCOVERS}
        onClick={handleFewer}
      >
        <Minus size={20} aria-hidden="true" />
      </IconButton>
      <strong>{value}</strong>
      <IconButton
        aria-label={MORE_UNDERCOVERS}
        disabled={isDisabled || value >= MOST_UNDERCOVERS}
        onClick={handleMore}
      >
        <Plus size={20} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
