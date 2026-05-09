import { serializeInteger } from '@/serialize/number'

/**
 * Serializes a Date.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-4.1.10 | RFC 9651 section 4.1.10}
 */
export function serializeDate(value: number): string {
  return `@${serializeInteger(value)}`
}
