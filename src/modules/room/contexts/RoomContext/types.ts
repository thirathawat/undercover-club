import type { Room, StageCommand } from 'modules/connection/types';

/** What every part of the room page can read and do. */
export interface RoomContextValue {
  room: Room;
  /** Nothing can be sent now. */
  isDisabled: boolean;
  /** Sends a command for the stage on the screen; tells whether it was done. */
  sendCommand: (command: StageCommand) => Promise<boolean>;
}
