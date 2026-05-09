import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeDisplayString } from '@/serialize/display-string'

describe('serializeDisplayString', () => {
  it('serializes a plain ASCII string', () => {
    expect(serializeDisplayString('hello')).toBe('%"hello"')
  })

  it('percent-encodes UTF-8 multi-byte characters', () => {
    expect(serializeDisplayString('héllo')).toBe('%"h%c3%a9llo"')
  })

  it('percent-encodes the percent character', () => {
    expect(serializeDisplayString('100%')).toBe('%"100%25"')
  })

  it('percent-encodes the double-quote character', () => {
    expect(serializeDisplayString('a"b')).toBe('%"a%22b"')
  })

  it('percent-encodes control characters', () => {
    expect(serializeDisplayString('\x01')).toBe('%"%01"')
  })

  it('throws on lone surrogate', () => {
    expect(() => serializeDisplayString('\uD83D')).toThrow(SerializeError)
  })
})
