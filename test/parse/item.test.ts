import { describe, expect, it } from 'vitest'

import type { Cursor } from '@/parse/cursor'
import { parseItemInternal } from '@/parse/item'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseItemInternal', () => {
  it('parses a bare token', () => {
    const result = parseItemInternal(cursor('foo'))
    expect(result.type).toBe('item')
    expect(result.value).toEqual({ type: 'token', value: 'foo' })
    expect(result.parameters.size).toBe(0)
  })

  it('parses a token with parameters', () => {
    const result = parseItemInternal(cursor('foo;q=0.5'))
    expect(result.value).toEqual({ type: 'token', value: 'foo' })
    expect(result.parameters.get('q')).toEqual({ type: 'decimal', value: 0.5 })
  })

  it('parses an integer with multiple parameters', () => {
    const result = parseItemInternal(cursor('42;a;b=?0'))
    expect(result.value).toEqual({ type: 'integer', value: 42 })
    expect([...result.parameters.entries()]).toEqual([
      ['a', { type: 'boolean', value: true }],
      ['b', { type: 'boolean', value: false }],
    ])
  })
})
