import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseToken } from '@/parse/token'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseToken', () => {
  it('parses a simple token', () => {
    expect(parseToken(cursor('foo'))).toBe('foo')
  })

  it('parses a token with mime-style slash and colon', () => {
    expect(parseToken(cursor('application/json'))).toBe('application/json')
  })

  it('parses a token starting with star', () => {
    expect(parseToken(cursor('*'))).toBe('*')
  })

  it('stops at a delimiter', () => {
    const c = cursor('foo;bar')
    expect(parseToken(c)).toBe('foo')
    expect(c.offset).toBe(3)
  })

  it('throws when first character is invalid', () => {
    expect(() => parseToken(cursor('1abc'))).toThrow(ParseError)
  })
})
