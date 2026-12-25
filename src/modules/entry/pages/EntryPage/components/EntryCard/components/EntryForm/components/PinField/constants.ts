/** Same length as the server's. */
export const PIN_LENGTH = 6;
/** Digits of any other script are refused, as on the server. */
export const PIN_PATTERN = `[0-9]{${PIN_LENGTH}}`;
