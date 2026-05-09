import { describe, expect, it } from 'vitest'

import { dictionary, item, list, optional, refine, withDefault } from '@/schema'

describe('dictionary schema', () => {
  it('parses Cache-Control style header into typed object', () => {
    const schema = dictionary({
      'max-age': item('integer'),
      private: item('boolean'),
    })

    const parsed = schema.parse('max-age=600, private')
    expect(parsed['max-age']).toBe(600)
    expect(parsed.private).toBe(true)
  })

  it('returns undefined for missing keys', () => {
    const schema = dictionary({ a: item('integer') })
    const parsed = schema.parse('')
    expect(parsed.a).toBeUndefined()
  })

  it('supports default values', () => {
    const schema = dictionary({ a: withDefault(item('integer'), 0) })
    expect(schema.parse('').a).toBe(0)
  })

  it('supports refine', () => {
    const positive = refine(item('integer'), (v) => v > 0, 'must be positive')
    const schema = dictionary({ a: positive })
    expect(() => schema.parse('a=-1')).toThrow(/positive/)
  })

  it('treats inner list dictionary values via list schemas', () => {
    const schema = dictionary({ tags: list(item('token')) })
    const parsed = schema.parse('tags=(a b c)')
    expect(parsed.tags).toEqual(['a', 'b', 'c'])
  })

  it('safeParse returns ok=false on parse failure', () => {
    const schema = dictionary({ a: item('integer') })
    const result = schema.safeParse('a=,,')
    expect(result.ok).toBe(false)
  })

  it('optional returns the field T or undefined', () => {
    const schema = dictionary({ q: optional(item('decimal')) })
    expect(schema.parse('').q).toBeUndefined()
    expect(schema.parse('q=0.5').q).toBe(0.5)
  })
})

describe('list schema as top-level', () => {
  it('parses a list of tokens', () => {
    const schema = list(item('token'))
    expect(schema.parse('a, b, c')).toEqual(['a', 'b', 'c'])
  })
})
