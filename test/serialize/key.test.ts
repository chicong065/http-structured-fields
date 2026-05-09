import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeKey } from '@/serialize/key'

describe('serializeKey', () => {
  it('serializes a simple key', () => {
    expect(serializeKey('foo')).toBe('foo')
  })

  it('serializes a key with allowed punctuation', () => {
    expect(serializeKey('a-b_c.d*9')).toBe('a-b_c.d*9')
  })

  it('rejects empty key', () => {
    expect(() => serializeKey('')).toThrow(SerializeError)
  })

  it('rejects upper case', () => {
    expect(() => serializeKey('Foo')).toThrow(SerializeError)
  })

  it('rejects digit-first', () => {
    expect(() => serializeKey('1foo')).toThrow(SerializeError)
  })
})
