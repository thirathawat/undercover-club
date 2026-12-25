import Button from 'common/components/Button';
import { RequestType } from 'modules/connection/constants';
import * as locales from 'modules/entry/pages/EntryPage/locales';
import useRulesDialog from 'modules/rules/hooks/useRulesDialog';
import { NOTE_MAPPER } from './mappers';
import EntryForm from './components/EntryForm';
import EntryModeSwitch from './components/EntryModeSwitch';
import useEntryMode from './hooks/useEntryMode';
import styles from './styles.module.css';
import type { EntryCardProps } from './types';

/**
 * Lets the player choose a way in and fill in its form.
 * Props: {@link EntryCardProps}.
 *
 * @example States
 * ```tsx
 * <EntryCard isBusy={false} onEnter={send} isOnline />
 * <EntryCard invitedCode="ABC234" isBusy={false} onEnter={send} isOnline />
 * ```
 */
export default function EntryCard({
  invitedCode,
  isOnline,
  isBusy,
  onEnter,
}: EntryCardProps) {
  const { openRulesDialog } = useRulesDialog();
  const {
    mode,
    setMode,
    startRecovery,
    cancelRecovery,
    recoveryTitleRef,
    recoverButtonRef,
  } = useEntryMode(invitedCode);

  return (
    <section className={styles.card} aria-label={locales.REGION}>
      <div className={styles.modes}>
        <EntryModeSwitch mode={mode} isDisabled={isBusy} onChange={setMode} />
      </div>
      {mode === RequestType.Recover && (
        <div className={styles.recovery}>
          <h2 ref={recoveryTitleRef} tabIndex={-1}>
            {locales.RECOVERY_TITLE}
          </h2>
          <p>{locales.RECOVERY_DESCRIPTION}</p>
        </div>
      )}
      <EntryForm
        mode={mode}
        invitedCode={invitedCode}
        isOnline={isOnline}
        isBusy={isBusy}
        onEnter={onEnter}
      />
      <p className={styles.note}>{NOTE_MAPPER[mode]}</p>
      <div className={styles.links}>
        {mode === RequestType.Join && (
          <Button
            ref={recoverButtonRef}
            variant="text"
            disabled={isBusy}
            onClick={startRecovery}
          >
            {locales.RECOVERY_TITLE}
          </Button>
        )}
        {mode === RequestType.Recover && (
          <Button variant="text" disabled={isBusy} onClick={cancelRecovery}>
            {locales.FIRST_TIME}
          </Button>
        )}
        <Button variant="text" onClick={openRulesDialog}>
          {locales.READ_RULES}
        </Button>
      </div>
    </section>
  );
}
