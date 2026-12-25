/**
 * Removes a text that this tab saved.
 *
 * @param key - Member of a module's session storage key enum
 *
 * @example
 * ```ts
 * removeSessionStorageItem('undercover-club:connection.seat')
 * ```
 */
export default function removeSessionStorageItem(key: string): void {
  try {
    sessionStorage.removeItem(key);
  } catch {
    // NOTE: Storage that cannot be opened holds nothing to remove.
  }
}
