import removeSessionStorageItem from 'common/utils/removeSessionStorageItem';
import { ConnectionSessionStorageKey } from 'modules/connection/keys';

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
