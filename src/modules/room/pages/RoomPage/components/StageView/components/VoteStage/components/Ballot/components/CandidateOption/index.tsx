import { Check } from 'lucide-react';
import Avatar from 'common/components/Avatar';
import styles from './styles.module.css';
import type { CandidateOptionProps } from './types';

/**
 * One player to vote for. Props: {@link CandidateOptionProps}.
 *
 * @example States
 * ```tsx
 * <CandidateOption
 *   player={player}
 *   isDisabled={false}
 *   onChoose={setChosenId}
 *   isChosen
 * />
 * ```
 */
export default function CandidateOption({
  player,
  isChosen,
  isDisabled,
  onChoose,
}: CandidateOptionProps) {
  const { id, name, avatar } = player;

  /** Chooses this player, without voting yet. */
  const handleClick = () => onChoose(id);

  return (
    <button
      className={styles.candidate}
      type="button"
      disabled={isDisabled}
      aria-pressed={isChosen}
      onClick={handleClick}
    >
      <Avatar index={avatar} />
      <span className={styles.name}>{name}</span>
      <span className={styles.mark}>
        {isChosen && (
          <Check className={styles.check} size={16} aria-hidden="true" />
        )}
      </span>
    </button>
  );
}
