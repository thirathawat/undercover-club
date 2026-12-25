import type { Player } from 'modules/connection/types';
import type { RemovePlayerDialogProps } from 'modules/room/components/RemovePlayerDialog/types';

/** Input of `useRemovalTarget()`. */
export type UseRemovalTargetParams = RemovePlayerDialogProps;

/** Whom the question about removing a player is about. */
export interface UseRemovalTargetReturn {
  /** Absent once the player cannot be removed any more. */
  player?: Player;
}
