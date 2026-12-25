import { AVATARS } from 'common/constants';
import field from 'common/styles/field.module.css';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import { OFFERED_AVATAR_COUNT } from './constants';
import AvatarOption from './components/AvatarOption';
import styles from './styles.module.css';
import type { AvatarPickerProps } from './types';

/**
 * Offers the first avatars of the list. Props: {@link AvatarPickerProps}.
 *
 * @example States
 * ```tsx
 * <AvatarPicker value={0} isDisabled={false} onChange={setAvatar} />
 * ```
 */
export default function AvatarPicker({
  value,
  isDisabled,
  onChange,
}: AvatarPickerProps) {
  return (
    <fieldset className={styles.field} disabled={isDisabled}>
      <legend className={field.label}>{locales.AVATARS}</legend>
      <div className={styles.options}>
        {AVATARS.slice(0, OFFERED_AVATAR_COUNT).map((emoji, index) => (
          <AvatarOption
            key={emoji}
            index={index}
            emoji={emoji}
            isSelected={index === value}
            onSelect={onChange}
          />
        ))}
      </div>
    </fieldset>
  );
}
