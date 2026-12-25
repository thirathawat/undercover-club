import type { Problem } from 'modules/connection/types';
import { PROBLEM_TEXT_MAPPER } from './mappers';

/**
 * Explains a problem to the player in Thai.
 *
 * @returns The text, with the limit in it for rules that have one
 *
 * @example
 * ```ts
 * getProblemText({ code: RefusalCode.TextLength, limit: 80 })
 * // 'ข้อความต้องมี 1–80 ตัวอักษร'
 * ```
 */
export default function getProblemText({ code, limit = 0 }: Problem): string {
  const text = PROBLEM_TEXT_MAPPER[code];
  return typeof text === 'string' ? text : text(limit);
}
