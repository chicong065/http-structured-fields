import { describe, expect, it } from 'vitest'

import { serializeBareItem } from '@/serialize/bare-item'

describe('serializeBareItem', () => {
  it('dispatches by type', () => {
    expect(serializeBareItem({ type: 'integer', value: 42 })).toBe('42')
    expect(serializeBareItem({ type: 'decimal', value: 1.5 })).toBe('1.5')
    expect(serializeBareItem({ type: 'string', value: 'hi' })).toBe('"hi"')
    expect(serializeBareItem({ type: 'token', value: 'foo' })).toBe('foo')
    expect(
      serializeBareItem({
        type: 'byteSequence',
        value: new Uint8Array([0x61]),
      })
    ).toBe(':YQ==:')
    expect(serializeBareItem({ type: 'boolean', value: true })).toBe('?1')
    expect(serializeBareItem({ type: 'date', value: 0 })).toBe('@0')
    expect(serializeBareItem({ type: 'displayString', value: 'hi' })).toBe('%"hi"')
  })
})
