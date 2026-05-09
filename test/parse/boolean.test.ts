import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import { parseBoolean } from '@/parse/boolean'
import type { Cursor } from '@/parse/cursor'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseBoolean', () => {
  it('parses true', () => {
    expect(parseBoolean(cursor('?1'))).toBe(true)
  })

  it('parses false', () => {
    expect(parseBoolean(cursor('?0'))).toBe(false)
  })

  it('throws on missing question mark', () => {
    expect(() => parseBoolean(cursor('1'))).toThrow(ParseError)
  })

  it('throws on invalid digit', () => {
    expect(() => parseBoolean(cursor('?2'))).toThrow(ParseError)
  })
})
