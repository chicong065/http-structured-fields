import { describe, expect, it } from 'vitest'

import { serializeDictionary, serializeItem, serializeList } from '@/serialize'

describe('serializeItem', () => {
  it('serializes a token item', () => {
    expect(
      serializeItem({
        type: 'item',
        value: { type: 'token', value: 'foo' },
        parameters: new Map(),
      })
    ).toBe('foo')
  })
})

describe('serializeList', () => {
  it('serializes a list of items', () => {
    expect(
      serializeList([
        {
          type: 'item',
          value: { type: 'token', value: 'a' },
          parameters: new Map(),
        },
        {
          type: 'item',
          value: { type: 'token', value: 'b' },
          parameters: new Map(),
        },
      ])
    ).toBe('a, b')
  })
})

describe('serializeDictionary', () => {
  it('serializes a dictionary', () => {
    expect(
      serializeDictionary(
        new Map([
          [
            'a',
            {
              type: 'item',
              value: { type: 'integer', value: 1 },
              parameters: new Map(),
            },
          ],
        ])
      )
    ).toBe('a=1')
  })
})
