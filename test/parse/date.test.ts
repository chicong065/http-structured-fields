import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseDate } from '@/parse/date'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseDate', () => {
  it('parses a positive epoch seconds value', () => {
    expect(parseDate(cursor('@1735689600'))).toBe(1735689600)
  })

  it('parses zero', () => {
    expect(parseDate(cursor('@0'))).toBe(0)
  })

  it('parses a negative epoch seconds value', () => {
    expect(parseDate(cursor('@-1'))).toBe(-1)
  })

  it('throws when the body is a decimal', () => {
    expect(() => parseDate(cursor('@1.5'))).toThrow(ParseError)
  })

  it('throws when the at-sign is missing', () => {
    expect(() => parseDate(cursor('100'))).toThrow(ParseError)
  })
})
