/**
 * Parses a text that may not be JSON.
 *
 * @param text - Text from outside the app
 * @returns The value to validate, or `undefined` for malformed text
 *
 * @example
 * ```ts
 * parseJson('{"code":"ABC234"}') // { code: 'ABC234' }
 * parseJson('{') // undefined
 * ```
 */
export default function parseJson(text: string): unknown {
  try {
    return JSON.parse(text);
  } catch {
    return undefined;
  }
}
