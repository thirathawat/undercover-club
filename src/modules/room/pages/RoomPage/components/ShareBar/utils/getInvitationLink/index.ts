import { ConnectionQueryStringKey } from 'modules/connection/keys';

/**
 * Builds the link that opens the join form with the room code filled in.
 *
 * @param code - Room code
 * @returns An absolute address of this site
 *
 * @example
 * ```ts
 * getInvitationLink('ABC234') // 'https://example.com/?room=ABC234'
 * ```
 */
export default function getInvitationLink(code: string): string {
  return `${window.location.origin}/?${ConnectionQueryStringKey.Room}=${code}`;
}
