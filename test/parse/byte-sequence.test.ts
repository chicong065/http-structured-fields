import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import { parseByteSequence } from '@/parse/byte-sequence'
import type { Cursor } from '@/parse/cursor'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseByteSequence', () => {
  it('parses a base64 byte sequence', () => {
    const result = parseByteSequence(cursor(':aGVsbG8=:'))
    expect(Array.from(result)).toEqual([0x68, 0x65, 0x6c, 0x6c, 0x6f])
  })

  it('parses an empty byte sequence', () => {
    const result = parseByteSequence(cursor('::'))
    expect(Array.from(result)).toEqual([])
  })

  it('rejects missing closing colon', () => {
    expect(() => parseByteSequence(cursor(':aGVsbG8='))).toThrow(ParseError)
  })

  it('rejects invalid base64', () => {
    expect(() => parseByteSequence(cursor(':a===:'))).toThrow(ParseError)
  })

  it('advances the cursor past the closing colon', () => {
    const c = cursor(':aGVsbG8=:rest')
    parseByteSequence(c)
    expect(c.offset).toBe(10)
  })
})
