import type { ConfirmModalProps } from 'modules/room/components/ConfirmModal/types';

/** Input of `useConfirmation()`. */
export type UseConfirmationParams = Pick<
  ConfirmModalProps,
  'onConfirm' | 'onClose'
>;

/** How the confirmed action is going. */
export interface UseConfirmationReturn {
  isPending: boolean;
  /** The last attempt was not carried out. */
  hasFailed: boolean;
  /** Runs the action and closes the dialog when it succeeds. */
  confirm: () => Promise<void>;
}
