/** Props of an action only the host can take. */
export interface HostActionProps {
  label: string;
  /** Shown to everyone who is not the host. */
  waitingText: string;
  onClick: () => void;
  /** The action cannot be taken yet, even when something can be sent. */
  isBlocked?: boolean;
}
