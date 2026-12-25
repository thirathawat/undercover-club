import Banner from 'common/components/Banner';
import { BannerTone } from 'common/components/Banner/constants';
import Button from 'common/components/Button';
import Modal from 'common/components/Modal';
import { CLOSE_DIALOG } from 'modules/room/locales/dialogs';
import useConfirmation from './hooks/useConfirmation';
import styles from './styles.module.css';
import type { ConfirmModalProps } from './types';

/**
 * Asks before an action that cannot be undone. Props: {@link ConfirmModalProps}.
 *
 * `onConfirm` runs once per press; the dialog cannot be closed meanwhile. It
 * calls `onClose` after a success. Otherwise it stays open with `failureText`,
 * and the cancel button offers to close the dialog.
 *
 * @example States
 * ```tsx
 * <ConfirmModal {...texts} onConfirm={handleConfirm} onClose={handleClose} />
 * <ConfirmModal
 *   {...texts}
 *   onConfirm={handleConfirm}
 *   onClose={handleClose}
 *   isConfirmDisabled
 * />
 * ```
 */
export default function ConfirmModal({
  title,
  description,
  cancelLabel,
  confirmLabel,
  confirmIcon: ConfirmIcon,
  pendingTitle,
  pendingLabel,
  failureText,
  onConfirm,
  onClose,
  isConfirmDisabled = false,
}: ConfirmModalProps) {
  const { isPending, hasFailed, confirm } = useConfirmation({
    onConfirm,
    onClose,
  });

  return (
    <Modal
      title={isPending ? pendingTitle : title}
      isBusy={isPending}
      onClose={onClose}
    >
      <p className={styles.description}>{description}</p>
      {hasFailed && (
        <Banner className={styles.failure} tone={BannerTone.Error}>
          {failureText}
        </Banner>
      )}
      <div className={styles.actions}>
        <Button variant="secondary" disabled={isPending} onClick={onClose}>
          {hasFailed ? CLOSE_DIALOG : cancelLabel}
        </Button>
        <Button
          variant="danger"
          disabled={isConfirmDisabled || isPending}
          onClick={confirm}
        >
          {isPending ? pendingLabel : confirmLabel}
          {ConfirmIcon && <ConfirmIcon size={17} aria-hidden="true" />}
        </Button>
      </div>
    </Modal>
  );
}
