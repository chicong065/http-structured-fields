import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeDate } from '@/serialize/date'

describe('serializeDate', () => {
  it('serializes positive epoch seconds with @ prefix', () => {
    expect(serializeDate(1735689600)).toBe('@1735689600')
  })

  it('serializes zero', () => {
    expect(serializeDate(0)).toBe('@0')
  })

  it('serializes negative epoch seconds', () => {
    expect(serializeDate(-1)).toBe('@-1')
  })

  it('throws on non-integer', () => {
    expect(() => serializeDate(1.5)).toThrow(SerializeError)
  })

  it('throws on out-of-range value', () => {
    expect(() => serializeDate(1_000_000_000_000_000)).toThrow(SerializeError)
  })
})
