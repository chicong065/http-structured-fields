import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import type { Cursor } from '@/parse/cursor'
import { parseDictionaryInternal } from '@/parse/dictionary'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseDictionaryInternal', () => {
  it('parses an empty dictionary', () => {
    expect(parseDictionaryInternal(cursor('')).size).toBe(0)
  })

  it('parses a single key with value', () => {
    const result = parseDictionaryInternal(cursor('max-age=600'))
    const entry = result.get('max-age')
    expect(entry?.type).toBe('item')
    if (entry?.type === 'item') {
      expect(entry.value).toEqual({ type: 'integer', value: 600 })
    }
  })

  it('parses a key with no value (boolean true)', () => {
    const result = parseDictionaryInternal(cursor('private'))
    const entry = result.get('private')
    if (entry?.type === 'item') {
      expect(entry.value).toEqual({ type: 'boolean', value: true })
    }
  })

  it('parses multiple entries separated by comma', () => {
    const result = parseDictionaryInternal(cursor('a=1, b=2, c'))
    expect([...result.keys()]).toEqual(['a', 'b', 'c'])
  })

  it('parses an inner-list-valued entry', () => {
    const result = parseDictionaryInternal(cursor('paths=(a b)'))
    const entry = result.get('paths')
    expect(entry?.type).toBe('innerList')
  })

  it('rejects trailing comma', () => {
    expect(() => parseDictionaryInternal(cursor('a=1,'))).toThrow(ParseError)
  })

  it('preserves first-occurrence position on repeated keys', () => {
    const result = parseDictionaryInternal(cursor('a=1, b=2, a=3'))
    expect([...result.keys()]).toEqual(['a', 'b'])
    const entry = result.get('a')
    if (entry?.type === 'item') {
      expect(entry.value).toEqual({ type: 'integer', value: 3 })
    }
  })
})
