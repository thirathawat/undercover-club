import setSessionStorageItem from 'common/utils/setSessionStorageItem';
import {
  ConnectionQueryStringKey,
  ConnectionSessionStorageKey,
} from 'modules/connection/keys';
import type { Session } from 'modules/connection/types';

/**
 * Saves the seat for a reload and puts the room in the address, which then
 * works as an invitation.
 *
 * @param session - The seat this tab holds
 * @returns False when the browser refuses storage
 *
 * @example
 * ```ts
 * rememberSeat({ code: 'ABC234', playerId: 'p1', token: 'example' }) // true
 * ```
 */
export default function rememberSeat(session: Session): boolean {
  const address = new URL(window.location.href);
  address.searchParams.set(ConnectionQueryStringKey.Room, session.code);
  window.history.replaceState({}, '', address);

  return setSessionStorageItem({
    key: ConnectionSessionStorageKey.Seat,
    value: JSON.stringify(session),
  });
}
