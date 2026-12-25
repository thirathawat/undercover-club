/** Length of the codes the server makes. */
export const ROOM_CODE_LENGTH = 6;
/** Codes have no 0 or 1, which look like letters. */
export const ROOM_CODE_PATTERN = `[A-Z2-9]{${ROOM_CODE_LENGTH}}`;
