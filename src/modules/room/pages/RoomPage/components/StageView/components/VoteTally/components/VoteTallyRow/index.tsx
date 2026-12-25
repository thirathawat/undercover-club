import type { CSSProperties } from 'react';
import { VOTES } from 'modules/room/locales/result';
import styles from './styles.module.css';
import type { VoteTallyRowProps } from './types';

/**
 * One player's votes as a number and a bar. Props: {@link VoteTallyRowProps}.
 *
 * @example States
 * ```tsx
 * <VoteTallyRow name="Mint" count={2} total={3} />
 * ```
 */
export default function VoteTallyRow({
  name,
  count,
  total,
}: VoteTallyRowProps) {
  const share = { '--vote-share': count / total } as CSSProperties;

  return (
    <li className={styles.row}>
      <span className={styles.name}>{name}</span>
      <span className={styles.bar} style={share} aria-hidden="true">
        <i />
      </span>
      <strong>{VOTES(count)}</strong>
    </li>
  );
}
