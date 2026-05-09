import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseKey } from '@/parse/key'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseKey', () => {
  it('parses a simple key', () => {
    expect(parseKey(cursor('foo'))).toBe('foo')
  })

  it('parses a key with digits, dots, dashes, underscores, stars', () => {
    expect(parseKey(cursor('a-b_c.d*9'))).toBe('a-b_c.d*9')
  })

  it('parses a key starting with star', () => {
    expect(parseKey(cursor('*key'))).toBe('*key')
  })

  it('rejects upper case', () => {
    expect(() => parseKey(cursor('Foo'))).toThrow(ParseError)
  })

  it('rejects digit-first', () => {
    expect(() => parseKey(cursor('1foo'))).toThrow(ParseError)
  })

  it('stops at delimiter', () => {
    const c = cursor('foo=1')
    expect(parseKey(c)).toBe('foo')
    expect(c.offset).toBe(3)
  })
})
