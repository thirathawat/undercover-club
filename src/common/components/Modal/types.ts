import type { ReactNode } from 'react';

/** Props of the modal dialog. */
export interface ModalProps {
  children: ReactNode;
  title: string;
  /** Called by the close button and when the browser closes, as on Escape. */
  onClose: () => void;
  /** Keeps the dialog open while its work is running. */
  isBusy?: boolean;
}
