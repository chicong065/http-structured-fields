import { describe, expect, it } from 'vitest'

import { ParseError } from '@/errors'
import { parseBareItem } from '@/parse/bare-item'
import type { Cursor } from '@/parse/cursor'

const cursor = (input: string): Cursor => ({ input, offset: 0 })

describe('parseBareItem', () => {
  it('dispatches to integer parsing', () => {
    expect(parseBareItem(cursor('42'))).toEqual({ type: 'integer', value: 42 })
  })

  it('dispatches to decimal parsing', () => {
    expect(parseBareItem(cursor('3.14'))).toEqual({
      type: 'decimal',
      value: 3.14,
    })
  })

  it('dispatches to negative integer', () => {
    expect(parseBareItem(cursor('-7'))).toEqual({
      type: 'integer',
      value: -7,
    })
  })

  it('dispatches to string parsing', () => {
    expect(parseBareItem(cursor('"foo"'))).toEqual({
      type: 'string',
      value: 'foo',
    })
  })

  it('dispatches to token parsing', () => {
    expect(parseBareItem(cursor('foo'))).toEqual({
      type: 'token',
      value: 'foo',
    })
  })

  it('dispatches to byte sequence parsing', () => {
    const result = parseBareItem(cursor(':aGVsbG8=:'))
    expect(result.type).toBe('byteSequence')
    if (result.type === 'byteSequence') {
      expect(Array.from(result.value)).toEqual([0x68, 0x65, 0x6c, 0x6c, 0x6f])
    }
  })

  it('dispatches to boolean parsing', () => {
    expect(parseBareItem(cursor('?1'))).toEqual({
      type: 'boolean',
      value: true,
    })
  })

  it('dispatches to date parsing', () => {
    expect(parseBareItem(cursor('@123'))).toEqual({
      type: 'date',
      value: 123,
    })
  })

  it('dispatches to display string parsing', () => {
    expect(parseBareItem(cursor('%"hi"'))).toEqual({
      type: 'displayString',
      value: 'hi',
    })
  })

  it('throws on empty input', () => {
    expect(() => parseBareItem(cursor(''))).toThrow(ParseError)
  })

  it('throws on unrecognized leading character', () => {
    expect(() => parseBareItem(cursor('!'))).toThrow(ParseError)
  })
})
