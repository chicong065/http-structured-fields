import { describe, expect, it } from 'vitest'

import type { Cursor } from '@/parse/cursor'
import { parseParameters } from '@/parse/parameters'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseParameters', () => {
  it('returns an empty map when no semicolon is present', () => {
    const result = parseParameters(cursor('rest'))
    expect(result.size).toBe(0)
  })

  it('parses a parameter without a value (boolean true)', () => {
    const result = parseParameters(cursor(';private'))
    expect(result.get('private')).toEqual({ type: 'boolean', value: true })
  })

  it('parses a parameter with a string value', () => {
    const result = parseParameters(cursor(';name="alice"'))
    expect(result.get('name')).toEqual({ type: 'string', value: 'alice' })
  })

  it('parses multiple parameters', () => {
    const result = parseParameters(cursor(';a=1;b=?0;c'))
    expect([...result.entries()]).toEqual([
      ['a', { type: 'integer', value: 1 }],
      ['b', { type: 'boolean', value: false }],
      ['c', { type: 'boolean', value: true }],
    ])
  })

  it('preserves first-occurrence position when a key repeats', () => {
    const result = parseParameters(cursor(';a=1;b=2;a=3'))
    const keys = [...result.keys()]
    expect(keys).toEqual(['a', 'b'])
    expect(result.get('a')).toEqual({ type: 'integer', value: 3 })
  })
})
