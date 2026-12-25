import { Check, ChevronDown } from 'lucide-react';
import type { ChangeEvent } from 'react';
import { ALL_VALUE } from 'modules/room/pages/RoomPage/components/HistoryPanel/constants';
import styles from './styles.module.css';
import type { FilterSelectProps } from './types';

/**
 * Menu of one filter, marked while it is in use.
 * Props: {@link FilterSelectProps}.
 *
 * @example States
 * ```tsx
 * <FilterSelect
 *   label="Round"
 *   allLabel="All rounds"
 *   options={new Map([['1', 'Round 1']])}
 *   value=""
 *   onChange={handleRoundChange}
 * />
 * ```
 */
export default function FilterSelect({
  label,
  allLabel,
  options,
  value,
  onChange,
}: FilterSelectProps) {
  const isActive = value !== ALL_VALUE;

  /** Filters by the chosen option. */
  const handleChange = (event: ChangeEvent<HTMLSelectElement>) =>
    onChange(event.target.value);

  return (
    <div className={styles.filter} data-active={isActive}>
      {isActive && (
        <Check className={styles.check} size={16} aria-hidden="true" />
      )}
      <select aria-label={label} value={value} onChange={handleChange}>
        <option value={ALL_VALUE}>{allLabel}</option>
        {[...options].map(([option, optionLabel]) => (
          <option key={option} value={option}>
            {optionLabel}
          </option>
        ))}
      </select>
      <ChevronDown className={styles.chevron} size={16} aria-hidden="true" />
    </div>
  );
}
