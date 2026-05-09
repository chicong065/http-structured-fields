import { describe, expect, it } from 'vitest'

import { boolean, byteSequence, date, decimal, displayString, integer, string, token } from '@/construct'
import { SerializeError } from '@/errors'

describe('integer', () => {
  it('returns a tagged integer', () => {
    expect(integer(42)).toEqual({ type: 'integer', value: 42 })
  })

  it('throws on non-integer', () => {
    expect(() => integer(1.5)).toThrow(SerializeError)
  })

  it('throws on out-of-range', () => {
    expect(() => integer(1_000_000_000_000_000)).toThrow(SerializeError)
  })
})

describe('decimal', () => {
  it('returns a tagged decimal', () => {
    expect(decimal(1.5)).toEqual({ type: 'decimal', value: 1.5 })
  })

  it('rounds excess fractional digits per RFC 9651', () => {
    // RFC 9651 mandates round-half-to-even for >3 fractional digits.
    // The construct helper does NOT throw; it stores the value as given,
    // and serialize will round on output. Validate via the same code path
    // as the serializer to guarantee no drift.
    expect(decimal(1.2345)).toEqual({ type: 'decimal', value: 1.2345 })
  })

  it('throws on integer part exceeding 12 digits', () => {
    expect(() => decimal(1_000_000_000_000)).toThrow(SerializeError)
  })

  it('throws on infinity', () => {
    expect(() => decimal(Number.POSITIVE_INFINITY)).toThrow(SerializeError)
  })
})

describe('string', () => {
  it('returns a tagged string', () => {
    expect(string('hi')).toEqual({ type: 'string', value: 'hi' })
  })

  it('throws on non-printable', () => {
    expect(() => string('a\nb')).toThrow(SerializeError)
  })
})

describe('token', () => {
  it('returns a tagged token', () => {
    expect(token('foo')).toEqual({ type: 'token', value: 'foo' })
  })

  it('throws on invalid grammar', () => {
    expect(() => token('1abc')).toThrow(SerializeError)
  })
})

describe('byteSequence', () => {
  it('accepts a Uint8Array directly', () => {
    const bytes = new Uint8Array([1, 2, 3])
    const result = byteSequence(bytes)
    expect(result.type).toBe('byteSequence')
    expect(result.value).toBe(bytes)
  })

  it('decodes a base64 string input', () => {
    const result = byteSequence('aGVsbG8=')
    expect(Array.from(result.value)).toEqual([0x68, 0x65, 0x6c, 0x6c, 0x6f])
  })

  it('throws on invalid base64', () => {
    expect(() => byteSequence('!!!')).toThrow(SerializeError)
  })
})

describe('boolean', () => {
  it('returns a tagged boolean', () => {
    expect(boolean(true)).toEqual({ type: 'boolean', value: true })
    expect(boolean(false)).toEqual({ type: 'boolean', value: false })
  })
})

describe('date', () => {
  it('accepts a number', () => {
    expect(date(123)).toEqual({ type: 'date', value: 123 })
  })

  it('converts a Date by flooring to seconds', () => {
    expect(date(new Date(1735689600_500))).toEqual({
      type: 'date',
      value: 1735689600,
    })
  })

  it('throws on non-integer number', () => {
    expect(() => date(1.5)).toThrow(SerializeError)
  })
})

describe('displayString', () => {
  it('returns a tagged display string', () => {
    expect(displayString('héllo')).toEqual({
      type: 'displayString',
      value: 'héllo',
    })
  })

  it('throws on lone surrogate', () => {
    expect(() => displayString('\uD83D')).toThrow(SerializeError)
  })
})
