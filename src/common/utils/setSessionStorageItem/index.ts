import type { SetSessionStorageItemParams } from './types';

/**
 * Saves a text for as long as this tab lives, reloads included.
 *
 * @returns False when the browser refuses storage
 *
 * @example
 * ```ts
 * setSessionStorageItem({ key: 'undercover-club:connection.seat', value: '{}' })
 * ```
 */
export default function setSessionStorageItem({
  key,
  value,
}: SetSessionStorageItemParams): boolean {
  try {
    sessionStorage.setItem(key, value);
    return true;
  } catch {
    return false;
  }
}
