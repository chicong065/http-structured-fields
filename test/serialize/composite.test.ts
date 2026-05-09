import { describe, expect, it } from 'vitest'

import { serializeDictionaryInternal } from '@/serialize/dictionary'
import { serializeInnerList } from '@/serialize/inner-list'
import { serializeItemInternal } from '@/serialize/item'
import { serializeListInternal } from '@/serialize/list'
import { serializeParameters } from '@/serialize/parameters'

describe('serializeParameters', () => {
  it('serializes empty parameters as empty string', () => {
    expect(serializeParameters(new Map())).toBe('')
  })

  it('omits the value for boolean true (canonical short form)', () => {
    expect(serializeParameters(new Map([['a', { type: 'boolean', value: true }]]))).toBe(';a')
  })

  it('emits explicit ?0 for boolean false', () => {
    expect(serializeParameters(new Map([['a', { type: 'boolean', value: false }]]))).toBe(';a=?0')
  })

  it('serializes typed values', () => {
    expect(
      serializeParameters(
        new Map([
          ['a', { type: 'integer', value: 1 }],
          ['b', { type: 'string', value: 'x' }],
        ])
      )
    ).toBe(';a=1;b="x"')
  })
})

describe('serializeItemInternal', () => {
  it('serializes value with parameters', () => {
    expect(
      serializeItemInternal({
        type: 'item',
        value: { type: 'token', value: 'foo' },
        parameters: new Map([['q', { type: 'decimal', value: 0.5 }]]),
      })
    ).toBe('foo;q=0.5')
  })
})

describe('serializeInnerList', () => {
  it('serializes empty inner list', () => {
    expect(
      serializeInnerList({
        type: 'innerList',
        value: [],
        parameters: new Map(),
      })
    ).toBe('()')
  })

  it('serializes members separated by single space', () => {
    const result = serializeInnerList({
      type: 'innerList',
      value: [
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
      ],
      parameters: new Map(),
    })
    expect(result).toBe('(a b)')
  })
})

describe('serializeListInternal', () => {
  it('serializes empty list', () => {
    expect(serializeListInternal([])).toBe('')
  })

  it('serializes mixed entries', () => {
    expect(
      serializeListInternal([
        {
          type: 'item',
          value: { type: 'token', value: 'a' },
          parameters: new Map(),
        },
        {
          type: 'innerList',
          value: [
            {
              type: 'item',
              value: { type: 'integer', value: 1 },
              parameters: new Map(),
            },
          ],
          parameters: new Map(),
        },
      ])
    ).toBe('a, (1)')
  })
})

describe('serializeDictionaryInternal', () => {
  it('serializes empty dictionary', () => {
    expect(serializeDictionaryInternal(new Map())).toBe('')
  })

  it('omits the value for boolean true', () => {
    expect(
      serializeDictionaryInternal(
        new Map([
          [
            'a',
            {
              type: 'item',
              value: { type: 'boolean', value: true },
              parameters: new Map(),
            },
          ],
        ])
      )
    ).toBe('a')
  })

  it('serializes mixed entries with separators', () => {
    expect(
      serializeDictionaryInternal(
        new Map([
          [
            'a',
            {
              type: 'item',
              value: { type: 'integer', value: 1 },
              parameters: new Map(),
            },
          ],
          [
            'b',
            {
              type: 'item',
              value: { type: 'integer', value: 2 },
              parameters: new Map(),
            },
          ],
        ])
      )
    ).toBe('a=1, b=2')
  })
})
