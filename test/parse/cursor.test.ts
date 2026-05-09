import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import { advance, expect as expectChar, peek, skipSP } from '@/parse/cursor'
import type { Cursor } from '@/parse/cursor'

const make = (input: string, offset = 0): Cursor => ({ input, offset })

describe('peek', () => {
  it('returns the current character code', () => {
    expect(peek(make('abc'))).toBe(0x61)
  })

  it('returns -1 at end of input', () => {
    expect(peek(make('ab', 2))).toBe(-1)
  })
})

describe('advance', () => {
  it('bumps offset by one', () => {
    const cursor = make('abc')
    advance(cursor)
    expect(cursor.offset).toBe(1)
  })
})

describe('expect', () => {
  it('advances when the character matches', () => {
    const cursor = make('(abc')
    expectChar(cursor, 0x28, "expected '('")
    expect(cursor.offset).toBe(1)
  })

  it('throws ParseError when the character does not match', () => {
    const cursor = make('xabc')
    expect(() => expectChar(cursor, 0x28, "expected '('")).toThrowError(ParseError)
    try {
      expectChar(make('xabc'), 0x28, "expected '('")
    } catch (error) {
      expect(error).toBeInstanceOf(ParseError)
      expect((error as ParseError).offset).toBe(0)
    }
  })

  it('throws ParseError at end of input', () => {
    const cursor = make('ab', 2)
    expect(() => expectChar(cursor, 0x28, "expected '('")).toThrowError(ParseError)
  })
})

describe('skipSP', () => {
  it('skips ASCII space (0x20) only', () => {
    const cursor = make('   abc')
    skipSP(cursor)
    expect(cursor.offset).toBe(3)
  })

  it('does not skip tab', () => {
    const cursor = make('\tabc')
    skipSP(cursor)
    expect(cursor.offset).toBe(0)
  })

  it('does nothing at end of input', () => {
    const cursor = make('ab', 2)
    skipSP(cursor)
    expect(cursor.offset).toBe(2)
  })
})
