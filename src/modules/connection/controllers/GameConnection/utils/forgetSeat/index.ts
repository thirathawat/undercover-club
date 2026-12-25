import { ConnectionSessionStorageKey } from 'modules/connection/keys';
import removeSessionStorageItem from './utils/removeSessionStorageItem';

/**
 * Removes the saved seat.
 *
 * @example
 * ```ts
 * forgetSeat()
 * ```
 */
export default function forgetSeat(): void {
  removeSessionStorageItem(ConnectionSessionStorageKey.Seat);
}
