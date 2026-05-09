import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeDecimal, serializeInteger } from '@/serialize/number'

describe('serializeInteger', () => {
  it('serializes a positive integer', () => {
    expect(serializeInteger(42)).toBe('42')
  })

  it('serializes zero', () => {
    expect(serializeInteger(0)).toBe('0')
  })

  it('serializes a negative integer', () => {
    expect(serializeInteger(-7)).toBe('-7')
  })

  it('throws on non-integer input', () => {
    expect(() => serializeInteger(1.5)).toThrow(SerializeError)
  })

  it('throws on out-of-range positive', () => {
    expect(() => serializeInteger(1_000_000_000_000_000)).toThrow(SerializeError)
  })

  it('throws on out-of-range negative', () => {
    expect(() => serializeInteger(-1_000_000_000_000_000)).toThrow(SerializeError)
  })

  it('throws on NaN', () => {
    expect(() => serializeInteger(Number.NaN)).toThrow(SerializeError)
  })
})

describe('serializeDecimal', () => {
  it('serializes 1.5 as 1.5', () => {
    expect(serializeDecimal(1.5)).toBe('1.5')
  })

  it('serializes integer-valued as 0.0', () => {
    expect(serializeDecimal(0)).toBe('0.0')
  })

  it('serializes 3.142 as 3.142', () => {
    expect(serializeDecimal(3.142)).toBe('3.142')
  })

  it('serializes negative decimal', () => {
    expect(serializeDecimal(-0.5)).toBe('-0.5')
  })

  it('throws when the integer part has more than 12 digits', () => {
    expect(() => serializeDecimal(1_000_000_000_000)).toThrow(SerializeError)
  })

  it('rounds to 3 fractional digits when the value has more', () => {
    // RFC 9651 §4.1.5: round to at most 3 fractional digits, do not throw.
    expect(serializeDecimal(0.1234)).toBe('0.123')
  })

  it('throws on NaN or infinity', () => {
    expect(() => serializeDecimal(Number.NaN)).toThrow(SerializeError)
    expect(() => serializeDecimal(Number.POSITIVE_INFINITY)).toThrow(SerializeError)
  })
})
