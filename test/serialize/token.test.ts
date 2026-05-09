import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeToken } from '@/serialize/token'

describe('serializeToken', () => {
  it('serializes a simple token', () => {
    expect(serializeToken('foo')).toBe('foo')
  })

  it('serializes a token with slash and colon', () => {
    expect(serializeToken('application/json')).toBe('application/json')
  })

  it('serializes a token starting with star', () => {
    expect(serializeToken('*')).toBe('*')
  })

  it('rejects empty token', () => {
    expect(() => serializeToken('')).toThrow(SerializeError)
  })

  it('rejects digit-first token', () => {
    expect(() => serializeToken('1abc')).toThrow(SerializeError)
  })

  it('rejects invalid characters', () => {
    expect(() => serializeToken('foo bar')).toThrow(SerializeError)
  })
})
