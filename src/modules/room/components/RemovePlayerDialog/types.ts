/** Props of the question about removing a player. */
export interface RemovePlayerDialogProps {
  playerId: string;
  /**
   * Called after the dialog closed by itself because the player can no longer
   * be removed. The button that opened it is gone too, so move the focus here.
   */
  onTargetGone: () => void;
}
