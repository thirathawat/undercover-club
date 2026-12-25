import { NO_WHITE_GUY } from 'modules/room/pages/RoomPage/constants';
import * as locales from 'modules/room/locales/settings';
import { ONE_WHITE_GUY } from './constants';
import styles from './styles.module.css';
import type { WhiteGuyToggleProps } from './types';

/**
 * Turns White Guy on and off. Props: {@link WhiteGuyToggleProps}.
 *
 * @example States
 * ```tsx
 * <WhiteGuyToggle value={0} isDisabled={false} onChange={handleChange} />
 * ```
 */
export default function WhiteGuyToggle({
  value,
  isDisabled,
  onChange,
}: WhiteGuyToggleProps) {
  const isOn = value > NO_WHITE_GUY;

  /** Turns White Guy on, or off when it is on. */
  const handleClick = () => onChange(isOn ? NO_WHITE_GUY : ONE_WHITE_GUY);

  return (
    <button
      className={styles.toggle}
      type="button"
      disabled={isDisabled}
      aria-label={locales.ENABLE_WHITE_GUY}
      aria-pressed={isOn}
      onClick={handleClick}
    >
      {isOn ? locales.ON : locales.OFF}
    </button>
  );
}
