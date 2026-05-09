import { describe, expect, it } from 'vitest'

import { serializeBoolean } from '@/serialize/boolean'

describe('serializeBoolean', () => {
  it('serializes true as ?1', () => {
    expect(serializeBoolean(true)).toBe('?1')
  })

  it('serializes false as ?0', () => {
    expect(serializeBoolean(false)).toBe('?0')
  })
})
