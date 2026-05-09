import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseIntegerOrDecimal } from '@/parse/number'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseIntegerOrDecimal', () => {
  it('parses a positive integer', () => {
    expect(parseIntegerOrDecimal(cursor('42'))).toEqual({
      type: 'integer',
      value: 42,
    })
  })

  it('parses a negative integer', () => {
    expect(parseIntegerOrDecimal(cursor('-7'))).toEqual({
      type: 'integer',
      value: -7,
    })
  })

  it('parses zero', () => {
    expect(parseIntegerOrDecimal(cursor('0'))).toEqual({
      type: 'integer',
      value: 0,
    })
  })

  it('parses the largest integer', () => {
    expect(parseIntegerOrDecimal(cursor('999999999999999'))).toEqual({
      type: 'integer',
      value: 999_999_999_999_999,
    })
  })

  it('parses a decimal with one fractional digit', () => {
    expect(parseIntegerOrDecimal(cursor('4.5'))).toEqual({
      type: 'decimal',
      value: 4.5,
    })
  })

  it('parses a decimal with three fractional digits', () => {
    expect(parseIntegerOrDecimal(cursor('1.234'))).toEqual({
      type: 'decimal',
      value: 1.234,
    })
  })

  it('parses a negative decimal', () => {
    expect(parseIntegerOrDecimal(cursor('-0.5'))).toEqual({
      type: 'decimal',
      value: -0.5,
    })
  })

  it('throws on integer with 16 digits', () => {
    expect(() => parseIntegerOrDecimal(cursor('1234567890123456'))).toThrow(ParseError)
  })

  it('throws on decimal with 4 fractional digits', () => {
    expect(() => parseIntegerOrDecimal(cursor('1.2345'))).toThrow(ParseError)
  })

  it('throws on decimal with no fractional digits after the dot', () => {
    expect(() => parseIntegerOrDecimal(cursor('1.'))).toThrow(ParseError)
  })

  it('throws on missing digits', () => {
    expect(() => parseIntegerOrDecimal(cursor('-'))).toThrow(ParseError)
  })

  it('advances the cursor only over the consumed digits', () => {
    const c = cursor('42x')
    parseIntegerOrDecimal(c)
    expect(c.offset).toBe(2)
  })
})
