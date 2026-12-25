/**
 * Reads a text that this tab saved.
 *
 * @param key - Member of a module's session storage key enum
 * @returns The text, or `undefined` when there is none or the browser refuses
 * storage
 *
 * @example
 * ```ts
 * getSessionStorageItem('undercover-club:connection.seat') // '{"code":"ABC234"}'
 * ```
 */
export default function getSessionStorageItem(key: string): string | undefined {
  try {
    return sessionStorage.getItem(key) ?? undefined;
  } catch {
    return undefined;
  }
}
