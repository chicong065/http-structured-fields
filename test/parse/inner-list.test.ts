import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseInnerList } from '@/parse/inner-list'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseInnerList', () => {
  it('parses an empty inner list', () => {
    const result = parseInnerList(cursor('()'))
    expect(result.type).toBe('innerList')
    expect(result.value).toHaveLength(0)
    expect(result.parameters.size).toBe(0)
  })

  it('parses an inner list with one item', () => {
    const result = parseInnerList(cursor('(foo)'))
    expect(result.value).toHaveLength(1)
    expect(result.value[0]?.value).toEqual({ type: 'token', value: 'foo' })
  })

  it('parses an inner list with multiple items separated by single space', () => {
    const result = parseInnerList(cursor('(foo bar 42)'))
    expect(result.value.map((entry) => entry.value)).toEqual([
      { type: 'token', value: 'foo' },
      { type: 'token', value: 'bar' },
      { type: 'integer', value: 42 },
    ])
  })

  it('parses an inner list with parameters on members', () => {
    const result = parseInnerList(cursor('(foo;q=0.5 bar)'))
    expect(result.value[0]?.parameters.get('q')).toEqual({
      type: 'decimal',
      value: 0.5,
    })
  })

  it('parses an inner list with parameters on the list itself', () => {
    const result = parseInnerList(cursor('(foo);x=1'))
    expect(result.parameters.get('x')).toEqual({ type: 'integer', value: 1 })
  })

  it('rejects missing closing paren', () => {
    expect(() => parseInnerList(cursor('(foo'))).toThrow(ParseError)
  })

  it('accepts multiple spaces between members (RFC 9651 allows OWS inside inner lists)', () => {
    // RFC 9651 §4.2.1.2 allows skipping any number of SP characters between
    // items; only tabs are forbidden. The canonical form uses a single space.
    const result = parseInnerList(cursor('(foo  bar)'))
    expect(result.value).toHaveLength(2)
    expect(result.value[0]?.value).toEqual({ type: 'token', value: 'foo' })
    expect(result.value[1]?.value).toEqual({ type: 'token', value: 'bar' })
  })
})
