import { describe, expect, it } from 'vitest'

import { decodeBase64 } from '@/util/base64'

describe('decodeBase64', () => {
  it('decodes a known string', () => {
    const result = decodeBase64('aGVsbG8=')
    expect(Array.from(result)).toEqual([0x68, 0x65, 0x6c, 0x6c, 0x6f]) // "hello"
  })

  it('decodes the empty string', () => {
    expect(Array.from(decodeBase64(''))).toEqual([])
  })

  it('decodes a single-byte input (two padding chars)', () => {
    expect(Array.from(decodeBase64('YQ=='))).toEqual([0x61])
  })

  it('decodes a two-byte input (one padding char)', () => {
    expect(Array.from(decodeBase64('YWI='))).toEqual([0x61, 0x62])
  })

  it('requires padding', () => {
    expect(() => decodeBase64('aGVsbG8')).toThrow()
  })

  it('rejects characters outside the alphabet', () => {
    expect(() => decodeBase64('aGV!bG8=')).toThrow()
  })

  it('rejects wrong-length input', () => {
    expect(() => decodeBase64('a===')).toThrow()
  })
})

import { encodeBase64 } from '@/util/base64'

describe('encodeBase64', () => {
  it('encodes a known byte sequence', () => {
    expect(encodeBase64(new Uint8Array([0x68, 0x65, 0x6c, 0x6c, 0x6f]))).toBe('aGVsbG8=')
  })

  it('encodes empty input as empty string', () => {
    expect(encodeBase64(new Uint8Array(0))).toBe('')
  })

  it('encodes one-byte input with two padding chars', () => {
    expect(encodeBase64(new Uint8Array([0x61]))).toBe('YQ==')
  })

  it('encodes two-byte input with one padding char', () => {
    expect(encodeBase64(new Uint8Array([0x61, 0x62]))).toBe('YWI=')
  })

  it('round-trips arbitrary bytes', () => {
    const original = new Uint8Array([0x00, 0xff, 0x7f, 0x80, 0x10, 0x20])
    const encoded = encodeBase64(original)
    expect(Array.from(decodeBase64(encoded))).toEqual(Array.from(original))
  })
})
