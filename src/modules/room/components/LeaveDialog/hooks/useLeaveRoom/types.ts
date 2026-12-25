/** What the player can do in the question about leaving. */
export interface UseLeaveRoomReturn {
  /** Resolves to whether the seat was given up. */
  leaveRoom: () => Promise<boolean>;
}
