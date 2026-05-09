import { describe, expect, it } from 'vitest'

import { boolean, innerList, integer, item, parameters, token } from '@/construct'
import { SerializeError } from '@/errors'

describe('item', () => {
  it('builds an item with empty parameters by default', () => {
    const result = item(token('foo'))
    expect(result.parameters.size).toBe(0)
  })

  it('builds an item with provided parameters', () => {
    const result = item(token('foo'), [['q', boolean(true)]])
    expect(result.parameters.get('q')).toEqual({
      type: 'boolean',
      value: true,
    })
  })
})

describe('innerList', () => {
  it('builds an inner list from items', () => {
    const result = innerList([item(token('a')), item(token('b'))])
    expect(result.value.map((entry) => entry.value)).toEqual([
      { type: 'token', value: 'a' },
      { type: 'token', value: 'b' },
    ])
  })
})

describe('parameters', () => {
  it('returns an empty Map when called with no arguments', () => {
    expect(parameters().size).toBe(0)
  })

  it('validates each key', () => {
    expect(() => parameters([['Bad', integer(1)]])).toThrow(SerializeError)
  })

  it('preserves insertion order', () => {
    const result = parameters([
      ['a', integer(1)],
      ['b', integer(2)],
    ])
    expect([...result.keys()]).toEqual(['a', 'b'])
  })
})
