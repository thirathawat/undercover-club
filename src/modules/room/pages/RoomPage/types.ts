import type { Phase } from 'modules/connection/constants';
import type { Room, StageOf, StageRequest } from 'modules/connection/types';

/** Props of the view of one phase. */
export interface StageProps<StagePhase extends Phase> {
  /** The room's stage, narrowed to this phase. */
  stage: StageOf<StagePhase>;
}

/** Props of the room page. */
export interface RoomPageProps {
  room: Room;
  /** Nothing can be sent now. */
  isDisabled: boolean;
  /** The player came here from another page. */
  shouldFocusTitle: boolean;
  /** Resolves to whether the server carried the request out. */
  onSend: (request: StageRequest) => Promise<boolean>;
}
