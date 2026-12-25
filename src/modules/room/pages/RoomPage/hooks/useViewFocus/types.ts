import type { RoomView } from 'modules/room/pages/RoomPage/constants';

/** Input of `useViewFocus()`. */
export interface UseViewFocusParams {
  view: RoomView;
  stageId: string;
}
