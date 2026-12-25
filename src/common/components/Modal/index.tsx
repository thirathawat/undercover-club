import { X } from 'lucide-react';
import { useId, type SyntheticEvent } from 'react';
import IconButton from 'common/components/IconButton';
import { CLOSE } from 'common/locales';
import useModalDialog from './hooks/useModalDialog';
import styles from './styles.module.css';
import type { ModalProps } from './types';

/**
 * Dialog that holds the keyboard until it is closed. Props: {@link ModalProps}.
 *
 * It is open for as long as it is rendered. Focus moves to the title and
 * returns to the opener afterwards.
 *
 * @example States
 * ```tsx
 * <Modal title="Rules" onClose={handleClose}>...</Modal>
 * <Modal title="Leave?" onClose={handleClose} isBusy>...</Modal>
 * ```
 */
export default function Modal({
  children,
  title,
  onClose,
  isBusy = false,
}: ModalProps) {
  const { dialogRef, titleRef } = useModalDialog({ isBusy });
  const titleId = useId();

  /** Closes on Escape, unless the dialog is busy. */
  const handleCancel = (event: SyntheticEvent) => {
    event.preventDefault();
    if (!isBusy) {
      onClose();
    }
  };

  /**
   * Keeps the dialog on screen while busy when the browser closes it, which
   * Chrome does on repeated Escape without asking; tells the owner otherwise.
   */
  const handleClose = () => {
    // NOTE: The event comes late. StrictMode has opened the dialog again by then.
    if (dialogRef.current?.open) {
      return;
    }
    if (!isBusy) {
      onClose();
      return;
    }
    dialogRef.current?.showModal();
    titleRef.current?.focus();
  };

  return (
    <dialog
      className={styles.modal}
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-busy={isBusy}
      onCancel={handleCancel}
      onClose={handleClose}
    >
      <h2 className={styles.title} ref={titleRef} id={titleId} tabIndex={-1}>
        {title}
      </h2>
      <IconButton
        className={styles.close}
        aria-label={CLOSE}
        disabled={isBusy}
        onClick={onClose}
      >
        <X size={20} aria-hidden="true" />
      </IconButton>
      {children}
    </dialog>
  );
}
