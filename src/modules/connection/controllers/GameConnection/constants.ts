import { LocalProblemCode } from 'modules/connection/constants';
import type { Problem } from 'modules/connection/types';

/** A request with no answer by then counts as lost. */
export const ANSWER_TIMEOUT_MS = 10_000;
/** Short, so that a passing drop is barely noticed. */
export const FIRST_RETRY_DELAY_MS = 500;
/** Keeps a long outage from delaying the return for minutes. */
export const LONGEST_RETRY_DELAY_MS = 10_000;
/** Each failed attempt doubles the wait before the next one. */
export const RETRY_BACKOFF_BASE = 2;
/** Problems that are over once the server is reached again. */
export const OUTAGE_PROBLEM_CODES: ReadonlySet<Problem['code']> = new Set([
  LocalProblemCode.Offline,
  LocalProblemCode.ConnectionDropped,
]);
