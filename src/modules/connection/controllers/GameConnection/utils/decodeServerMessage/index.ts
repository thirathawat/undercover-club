import { safeParse } from 'valibot';
import { SERVER_MESSAGE_SCHEMA } from 'modules/connection/constants';
import parseJson from 'modules/connection/controllers/GameConnection/utils/parseJson';
import type { DecodeServerMessageReturn } from './types';

/**
 * Checks and types a message from the server.
 *
 * Fields this app does not know are dropped, and a refusal it does not know
 * becomes `RefusalCode.Unexpected`, so a newer server still works.
 *
 * @param text - Text of one WebSocket message
 * @returns The message, or `undefined` when it breaks the contract
 *
 * @example
 * ```ts
 * decodeServerMessage('{"type":"removed","reason":"byHost"}')
 * decodeServerMessage('{"type":"chat"}') // undefined
 * ```
 */
export default function decodeServerMessage(
  text: string,
): DecodeServerMessageReturn {
  const { success, output } = safeParse(SERVER_MESSAGE_SCHEMA, parseJson(text));
  return success ? output : undefined;
}
