import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseString } from '@/parse/string'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseString', () => {
  it('parses a simple string', () => {
    expect(parseString(cursor('"hello"'))).toBe('hello')
  })

  it('parses an empty string', () => {
    expect(parseString(cursor('""'))).toBe('')
  })

  it('parses an escaped backslash', () => {
    expect(parseString(cursor('"a\\\\b"'))).toBe('a\\b')
  })

  it('parses an escaped quote', () => {
    expect(parseString(cursor('"a\\"b"'))).toBe('a"b')
  })

  it('throws on missing opening quote', () => {
    expect(() => parseString(cursor('hello'))).toThrow(ParseError)
  })

  it('throws on unterminated string', () => {
    expect(() => parseString(cursor('"hello'))).toThrow(ParseError)
  })

  it('throws on invalid escape', () => {
    expect(() => parseString(cursor('"a\\nb"'))).toThrow(ParseError)
  })

  it('throws on character outside 0x20 to 0x7E', () => {
    expect(() => parseString(cursor('"\x01"'))).toThrow(ParseError)
  })

  it('advances the cursor past the closing quote', () => {
    const c = cursor('"abc"x')
    parseString(c)
    expect(c.offset).toBe(5)
  })
})
