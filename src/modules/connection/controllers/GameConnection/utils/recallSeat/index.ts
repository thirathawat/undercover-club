import { safeParse } from 'valibot';
import { SESSION_SCHEMA } from 'modules/connection/constants';
import parseJson from 'modules/connection/controllers/GameConnection/utils/parseJson';
import { ConnectionSessionStorageKey } from 'modules/connection/keys';
import getSessionStorageItem from './utils/getSessionStorageItem';
import type { RecallSeatReturn } from './types';

/**
 * Reads the seat this tab held before a reload.
 *
 * @returns The seat, or `undefined` when none or a damaged one was saved
 *
 * @example
 * ```ts
 * recallSeat() // { code: 'ABC234', playerId: 'p1', token: 'example' }
 * ```
 */
export default function recallSeat(): RecallSeatReturn {
  const saved = getSessionStorageItem(ConnectionSessionStorageKey.Seat) ?? '';
  const { success, output } = safeParse(SESSION_SCHEMA, parseJson(saved));
  return success ? output : undefined;
}
