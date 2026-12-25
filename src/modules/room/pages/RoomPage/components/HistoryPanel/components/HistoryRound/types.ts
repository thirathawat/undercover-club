import type { HistoryRoundGroup } from 'modules/room/pages/RoomPage/components/HistoryPanel/types';

/** Props of the clues of one round. */
export interface HistoryRoundProps extends Omit<HistoryRoundGroup, 'key'> {
  /** Marks the viewer's own clues. */
  viewerId: string;
}
