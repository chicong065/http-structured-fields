import { describe, expect, it } from 'vitest'

import { ParseError, SerializeError } from '@/errors'

describe('ParseError', () => {
  it('captures offset and input', () => {
    const error = new ParseError('trailing data', {
      offset: 5,
      input: 'a=1, ',
    })
    expect(error.message).toBe('trailing data')
    expect(error.offset).toBe(5)
    expect(error.input).toBe('a=1, ')
    expect(error.name).toBe('ParseError')
    expect(error).toBeInstanceOf(Error)
  })
})

describe('SerializeError', () => {
  it('captures a machine-readable code', () => {
    const error = new SerializeError('integer out of range', {
      code: 'integer-range',
    })
    expect(error.message).toBe('integer out of range')
    expect(error.code).toBe('integer-range')
    expect(error.name).toBe('SerializeError')
    expect(error).toBeInstanceOf(Error)
  })
})
