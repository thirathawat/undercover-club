import styles from './styles.module.css';
import type { RuleSectionProps } from './types';

/**
 * One numbered rule, for use inside an `ol`. Props: {@link RuleSectionProps}.
 *
 * @example States
 * ```tsx
 * <RuleSection title="Vote" paragraphs={['Everyone votes once.']} />
 * ```
 */
export default function RuleSection({ title, paragraphs }: RuleSectionProps) {
  return (
    <li className={styles.rule}>
      <strong>{title}</strong>
      {paragraphs.map((paragraph) => (
        <p key={paragraph}>{paragraph}</p>
      ))}
    </li>
  );
}
