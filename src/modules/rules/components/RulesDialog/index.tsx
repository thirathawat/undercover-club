import Button from 'common/components/Button';
import Modal from 'common/components/Modal';
import useRulesDialog from 'modules/rules/hooks/useRulesDialog';
import * as locales from 'modules/rules/locales';
import RuleSection from './components/RuleSection';
import { RULE_SECTIONS } from './constants';
import styles from './styles.module.css';

/**
 * Explains how to play. Open it with `useRulesDialog()`.
 *
 * @example States
 * ```tsx
 * <RulesDialog />
 * ```
 */
export default function RulesDialog() {
  const { closeRulesDialog } = useRulesDialog();

  return (
    <Modal title={locales.TITLE} onClose={closeRulesDialog}>
      <ol className={styles.rules}>
        {RULE_SECTIONS.map(({ title, paragraphs }) => (
          <RuleSection key={title} title={title} paragraphs={paragraphs} />
        ))}
      </ol>
      <p className={styles.recovery}>{locales.RECOVERY_TEXT}</p>
      <Button className={styles.close} onClick={closeRulesDialog}>
        {locales.CLOSE_RULES}
      </Button>
    </Modal>
  );
}
