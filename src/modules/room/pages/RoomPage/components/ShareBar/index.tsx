import { Check, Link } from 'lucide-react';
import Button from 'common/components/Button';
import hidden from 'common/styles/visuallyHidden.module.css';
import * as locales from 'modules/room/locales/share';
import getInvitationLink from './utils/getInvitationLink';
import ManualCopy from './components/ManualCopy';
import { CopyStatus } from './constants';
import useCopy from './hooks/useCopy';
import styles from './styles.module.css';
import type { ShareBarProps } from './types';

/**
 * Shows the room code and copies the invitation link.
 * Props: {@link ShareBarProps}.
 *
 * @example States
 * ```tsx
 * <ShareBar code="ABC234" />
 * ```
 */
export default function ShareBar({ code }: ShareBarProps) {
  const link = getInvitationLink(code);
  const { status, copy } = useCopy(link);
  const hasFailed = status === CopyStatus.Failed;
  const isCopied = status === CopyStatus.Copied;
  const Icon = isCopied ? Check : Link;

  return (
    <>
      <div className={styles.bar}>
        <div className={styles.code}>
          <span>{locales.CODE}</span>
          <strong>{code}</strong>
        </div>
        <Button className={styles.invite} variant="secondary" onClick={copy}>
          <Icon size={18} aria-hidden="true" />
          {isCopied ? locales.COPIED : locales.INVITE}
        </Button>
        <span className={hidden.visuallyHidden} role="status">
          {isCopied && locales.COPIED_STATUS}
        </span>
      </div>
      <p className={styles.status} role="status">
        {hasFailed && locales.MANUAL_STATUS}
      </p>
      {hasFailed && <ManualCopy link={link} />}
    </>
  );
}
