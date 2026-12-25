import styles from './styles.module.css';
import type { SettingRowProps } from './types';

/**
 * One setting: what it is, beside its control. Props: {@link SettingRowProps}.
 *
 * @example States
 * ```tsx
 * <SettingRow label="Undercover" description="Gets another word">
 *   <UndercoverStepper value={1} isDisabled={false} onChange={handleChange} />
 * </SettingRow>
 * ```
 */
export default function SettingRow({
  label,
  description,
  children,
}: SettingRowProps) {
  return (
    <div className={styles.setting}>
      <div>
        <strong className={styles.label}>{label}</strong>
        <p className={styles.description}>{description}</p>
      </div>
      {children}
    </div>
  );
}
