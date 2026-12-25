import { ConnectionQueryStringKey } from 'modules/connection/keys';

/**
 * Takes the room out of the address, so that a reload opens the door.
 *
 * @example
 * ```ts
 * clearRoomAddress()
 * ```
 */
export default function clearRoomAddress(): void {
  const address = new URL(window.location.href);
  address.searchParams.delete(ConnectionQueryStringKey.Room);
  window.history.replaceState({}, '', address);
}
