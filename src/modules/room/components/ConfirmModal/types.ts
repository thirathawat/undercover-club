import type { LucideIcon } from 'lucide-react';

/** Props of the confirmation dialog. */
export interface ConfirmModalProps {
  title: string;
  description: string;
  cancelLabel: string;
  confirmLabel: string;
  /** Replaces the title while the action runs. */
  pendingTitle: string;
  /** Replaces the confirm label while the action runs. */
  pendingLabel: string;
  failureText: string;
  /** Resolves to whether the action was carried out. */
  onConfirm: () => Promise<boolean>;
  onClose: () => void;
  /** Follows the label of the confirm button. */
  confirmIcon?: LucideIcon;
  /** Blocks confirming, for example while offline. Closing still works. */
  isConfirmDisabled?: boolean;
}
