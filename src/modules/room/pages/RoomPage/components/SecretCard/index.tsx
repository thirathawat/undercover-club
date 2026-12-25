import { Eye, EyeOff, Fingerprint } from 'lucide-react';
import Button from 'common/components/Button';
import { SecretKind } from 'modules/connection/constants';
import * as locales from 'modules/room/locales/secret';
import { NEUTRAL_WORDING, WORD_WORDING } from './constants';
import useReveal from './hooks/useReveal';
import styles from './styles.module.css';
import type { SecretCardProps } from './types';

/**
 * The player's own word, hidden until they ask for it.
 * Props: {@link SecretCardProps}.
 *
 * While hidden, a White Guy's card is the same as anyone else's.
 *
 * @example States
 * ```tsx
 * <SecretCard
 *   secret={{ kind: SecretKind.Word, word: 'ชา' }}
 *   isNeutral={false}
 * />
 * <SecretCard secret={{ kind: SecretKind.WhiteGuy }} isNeutral />
 * ```
 */
export default function SecretCard({ secret, isNeutral }: SecretCardProps) {
  const { isRevealed, toggle } = useReveal();
  const wording = isNeutral ? NEUTRAL_WORDING : WORD_WORDING;
  const content =
    secret.kind === SecretKind.Word ? secret.word : locales.YOU_ARE_WHITE_GUY;
  const Icon = isRevealed ? EyeOff : Eye;

  return (
    <section className={styles.card} aria-label={locales.REGION}>
      <Fingerprint size={28} strokeWidth={1.5} aria-hidden="true" />
      <div className={styles.content}>
        <span>{wording.label}</span>
        <strong data-concealed={!isRevealed}>
          {isRevealed ? content : locales.CONCEALED}
        </strong>
      </div>
      <Button className={styles.toggle} variant="secondary" onClick={toggle}>
        <Icon size={18} aria-hidden="true" />
        {isRevealed ? wording.hide : wording.show}
      </Button>
    </section>
  );
}
