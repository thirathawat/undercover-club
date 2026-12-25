import { DEPARTED } from 'modules/room/locales/result';
import findPlayer from 'modules/room/utils/findPlayer';
import VoteTallyRow from './components/VoteTallyRow';
import styles from './styles.module.css';
import type { VoteTallyProps } from './types';

/**
 * Shows how many votes each player got. Props: {@link VoteTallyProps}.
 *
 * @example States
 * ```tsx
 * <VoteTally players={room.players} counts={{ p1: 2, p2: 1 }} />
 * ```
 */
export default function VoteTally({ players, counts }: VoteTallyProps) {
  const total = Object.values(counts).reduce((sum, count) => sum + count, 0);

  return (
    <ul className={styles.tally}>
      {Object.entries(counts).map(([id, count]) => (
        <VoteTallyRow
          key={id}
          name={findPlayer({ players, id })?.name ?? DEPARTED}
          count={count}
          total={total}
        />
      ))}
    </ul>
  );
}
