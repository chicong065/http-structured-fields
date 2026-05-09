import { describe, expect, it } from 'vitest'

import { serializeByteSequence } from '@/serialize/byte-sequence'

describe('serializeByteSequence', () => {
  it('wraps base64 in colons', () => {
    expect(serializeByteSequence(new Uint8Array([0x68, 0x65, 0x6c, 0x6c, 0x6f]))).toBe(':aGVsbG8=:')
  })

  it('serializes empty bytes as ::', () => {
    expect(serializeByteSequence(new Uint8Array(0))).toBe('::')
  })
})
