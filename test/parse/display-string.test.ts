import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseDisplayString } from '@/parse/display-string'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseDisplayString', () => {
  it('parses a plain ASCII display string', () => {
    expect(parseDisplayString(cursor('%"hello"'))).toBe('hello')
  })

  it('parses a display string with percent-encoded UTF-8', () => {
    // "héllo" with é = 0xC3 0xA9
    expect(parseDisplayString(cursor('%"h%c3%a9llo"'))).toBe('héllo')
  })

  it('parses an empty display string', () => {
    expect(parseDisplayString(cursor('%""'))).toBe('')
  })

  it('rejects missing percent prefix', () => {
    expect(() => parseDisplayString(cursor('"hello"'))).toThrow(ParseError)
  })

  it('rejects unterminated string', () => {
    expect(() => parseDisplayString(cursor('%"hello'))).toThrow(ParseError)
  })

  it('rejects invalid percent escape', () => {
    expect(() => parseDisplayString(cursor('%"h%zz"'))).toThrow(ParseError)
  })

  it('rejects invalid UTF-8 sequence', () => {
    // Lone 0x80 continuation byte is invalid UTF-8.
    expect(() => parseDisplayString(cursor('%"%80"'))).toThrow(ParseError)
  })

  it('rejects unencoded non-printable character', () => {
    expect(() => parseDisplayString(cursor('%"\x01"'))).toThrow(ParseError)
  })
})
