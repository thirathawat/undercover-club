/** A request with no answer by then counts as lost. */
export const ANSWER_TIMEOUT_MS = 10_000;
/** Short, so that a passing drop is barely noticed. */
export const FIRST_RETRY_DELAY_MS = 500;
/** Keeps a long outage from delaying the return for minutes. */
export const LONGEST_RETRY_DELAY_MS = 10_000;
/** Each failed attempt doubles the wait before the next one. */
export const RETRY_BACKOFF_BASE = 2;
