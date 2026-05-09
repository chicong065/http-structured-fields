import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeString } from '@/serialize/string'

describe('serializeString', () => {
  it('wraps a simple string in quotes', () => {
    expect(serializeString('hello')).toBe('"hello"')
  })

  it('escapes embedded quotes', () => {
    expect(serializeString('a"b')).toBe('"a\\"b"')
  })

  it('escapes embedded backslashes', () => {
    expect(serializeString('a\\b')).toBe('"a\\\\b"')
  })

  it('serializes empty string', () => {
    expect(serializeString('')).toBe('""')
  })

  it('throws on character outside 0x20 to 0x7E', () => {
    expect(() => serializeString('a\nb')).toThrow(SerializeError)
    expect(() => serializeString('café')).toThrow(SerializeError)
  })
})
