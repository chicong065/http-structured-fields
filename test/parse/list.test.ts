import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseListInternal } from '@/parse/list'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseListInternal', () => {
  it('parses an empty list', () => {
    expect(parseListInternal(cursor(''))).toEqual([])
  })

  it('parses a single item', () => {
    const result = parseListInternal(cursor('foo'))
    expect(result).toHaveLength(1)
    expect(result[0]?.type).toBe('item')
  })

  it('parses multiple items separated by comma and space', () => {
    const result = parseListInternal(cursor('foo, bar, 42'))
    expect(result).toHaveLength(3)
  })

  it('parses items with no space after comma', () => {
    const result = parseListInternal(cursor('foo,bar'))
    expect(result).toHaveLength(2)
  })

  it('parses inner lists mixed with items', () => {
    const result = parseListInternal(cursor('foo, (a b);x, baz'))
    expect(result).toHaveLength(3)
    expect(result[1]?.type).toBe('innerList')
  })

  it('rejects trailing comma', () => {
    expect(() => parseListInternal(cursor('foo,'))).toThrow(ParseError)
  })
})
