import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import { parseDictionary, parseItem, parseList, safeParseDictionary, safeParseItem, safeParseList } from '@/parse'

describe('parseItem', () => {
  it('strips leading and trailing space', () => {
    const result = parseItem('   foo   ')
    expect(result.value).toEqual({ type: 'token', value: 'foo' })
  })

  it('throws on trailing data', () => {
    expect(() => parseItem('foo, bar')).toThrow(ParseError)
  })
})

describe('parseList', () => {
  it('parses a list with surrounding space', () => {
    const result = parseList('  foo, bar  ')
    expect(result).toHaveLength(2)
  })
})

describe('parseDictionary', () => {
  it('parses a dictionary with surrounding space', () => {
    const result = parseDictionary('  a=1, b=2  ')
    expect([...result.keys()]).toEqual(['a', 'b'])
  })
})

describe('safeParseItem', () => {
  it('returns ok on success', () => {
    const result = safeParseItem('foo')
    expect(result.ok).toBe(true)
    if (result.ok) expect(result.value.value).toEqual({ type: 'token', value: 'foo' })
  })

  it('returns ok=false on malformed input', () => {
    const result = safeParseItem('foo,')
    expect(result.ok).toBe(false)
    if (!result.ok) expect(result.error).toBeInstanceOf(ParseError)
  })
})

describe('safeParseList', () => {
  it('returns ok=false on malformed input', () => {
    const result = safeParseList('foo,,')
    expect(result.ok).toBe(false)
  })
})

describe('safeParseDictionary', () => {
  it('returns ok=false on malformed input', () => {
    const result = safeParseDictionary('a=,')
    expect(result.ok).toBe(false)
  })
})
