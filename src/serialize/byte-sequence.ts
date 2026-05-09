import { encodeBase64 } from '@/util/base64'

/**
 * Serializes a Byte Sequence.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-4.1.8 | RFC 9651 section 4.1.8}
 */
export function serializeByteSequence(value: Uint8Array): string {
  return `:${encodeBase64(value)}:`
}
