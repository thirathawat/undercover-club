/** What this module keeps in session storage. */
export enum ConnectionSessionStorageKey {
  /** The seat this tab holds, for a reload. */
  Seat = 'undercover-club:connection.seat',
}

/** What this module reads from the address. */
export enum ConnectionQueryStringKey {
  /** Room code of an invitation. */
  Room = 'room',
}
