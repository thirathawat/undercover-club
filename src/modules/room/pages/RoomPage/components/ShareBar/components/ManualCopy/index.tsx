import { Copy } from 'lucide-react';
import { useId } from 'react';
import * as locales from 'modules/room/locales/share';
import useSelectOnMount from './hooks/useSelectOnMount';
import styles from './styles.module.css';
import type { ManualCopyProps } from './types';

/**
 * Offers the link, already selected, when the browser refuses to copy it.
 * Props: {@link ManualCopyProps}.
 *
 * @example States
 * ```tsx
 * <ManualCopy link="https://example.com/?room=ABC234" />
 * ```
 */
export default function ManualCopy({ link }: ManualCopyProps) {
  const inputRef = useSelectOnMount();
  const inputId = useId();

  return (
    <div className={styles.manual}>
      <label htmlFor={inputId}>{locales.LINK}</label>
      <input ref={inputRef} id={inputId} value={link} readOnly />
      <Copy size={18} aria-hidden="true" />
    </div>
  );
}
