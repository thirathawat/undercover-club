import { PlaceKind } from 'modules/connection/constants';
import type { Place } from 'modules/connection/types';
import * as locales from 'modules/root/pages/RootPage/locales';
import type { GetConnectionTextReturn } from './types';

/**
 * Words the state of the connection.
 *
 * @param place - Where the player is
 * @returns The text to show and the text to announce
 *
 * @example
 * ```ts
 * getConnectionText({ at: PlaceKind.Door, isOnline: true })
 * // { label: 'พร้อมเข้าวง', announcement: 'เชื่อมต่อแล้ว' }
 * ```
 */
export default function getConnectionText(
  place: Place,
): GetConnectionTextReturn {
  if (place.at === PlaceKind.Returning) {
    return {
      label: locales.RETURNING_LABEL,
      announcement: locales.RETURNING_ANNOUNCEMENT,
    };
  }
  if (place.isOnline) {
    return {
      label: locales.ONLINE_LABEL,
      announcement: locales.ONLINE_ANNOUNCEMENT,
    };
  }
  return {
    label: locales.CONNECTING_LABEL,
    announcement: locales.CONNECTING_ANNOUNCEMENT,
  };
}
