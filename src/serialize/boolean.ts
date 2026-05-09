/**
 * Serializes a Boolean.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-4.1.9 | RFC 9651 section 4.1.9}
 */
export function serializeBoolean(value: boolean): string {
  return value ? '?1' : '?0'
}
