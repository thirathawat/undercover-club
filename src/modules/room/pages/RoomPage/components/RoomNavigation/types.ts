import type { RoomView } from 'modules/room/pages/RoomPage/constants';

/** Props of the navigation between the room's views. */
export interface RoomNavigationProps {
  view: RoomView;
  /** Shown as a badge on the clues. */
  clueCount: number;
  onChange: (view: RoomView) => void;
}
