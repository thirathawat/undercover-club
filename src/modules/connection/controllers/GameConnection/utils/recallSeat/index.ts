import { safeParse } from 'valibot';
import getSessionStorageItem from 'common/utils/getSessionStorageItem';
import { SESSION_SCHEMA } from 'modules/connection/constants';
import { ConnectionSessionStorageKey } from 'modules/connection/keys';
import parseJson from 'modules/connection/utils/parseJson';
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
