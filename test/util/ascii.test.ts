import { describe, expect, it } from 'vitest'

import {
  isDigit,
  isKeyChar,
  isKeyStart,
  isLowerCaseAlpha,
  isTokenChar,
  isTokenStart,
  isUpperCaseAlpha,
} from '@/util/ascii'

describe('isLowerCaseAlpha', () => {
  it('matches a through z', () => {
    expect(isLowerCaseAlpha(0x61)).toBe(true)
    expect(isLowerCaseAlpha(0x7a)).toBe(true)
  })
  it('rejects upper case and digits', () => {
    expect(isLowerCaseAlpha(0x41)).toBe(false)
    expect(isLowerCaseAlpha(0x39)).toBe(false)
  })
})

describe('isUpperCaseAlpha', () => {
  it('matches A through Z', () => {
    expect(isUpperCaseAlpha(0x41)).toBe(true)
    expect(isUpperCaseAlpha(0x5a)).toBe(true)
  })
})

describe('isDigit', () => {
  it('matches 0 through 9', () => {
    expect(isDigit(0x30)).toBe(true)
    expect(isDigit(0x39)).toBe(true)
  })
  it('rejects letters', () => {
    expect(isDigit(0x61)).toBe(false)
  })
})

describe('isTokenStart', () => {
  it('matches ALPHA and *', () => {
    expect(isTokenStart(0x41)).toBe(true)
    expect(isTokenStart(0x61)).toBe(true)
    expect(isTokenStart(0x2a)).toBe(true)
  })
  it('rejects digit, colon, slash', () => {
    expect(isTokenStart(0x30)).toBe(false)
    expect(isTokenStart(0x3a)).toBe(false)
    expect(isTokenStart(0x2f)).toBe(false)
  })
})

describe('isTokenChar', () => {
  it('matches tchar plus colon and slash', () => {
    for (const ch of "!#$%&'*+-.^_`|~0123456789abcXYZ:/") {
      expect(isTokenChar(ch.charCodeAt(0))).toBe(true)
    }
  })
  it('rejects space and DEL', () => {
    expect(isTokenChar(0x20)).toBe(false)
    expect(isTokenChar(0x7f)).toBe(false)
  })
})

describe('isKeyStart', () => {
  it('matches lcalpha and *', () => {
    expect(isKeyStart(0x61)).toBe(true)
    expect(isKeyStart(0x2a)).toBe(true)
  })
  it('rejects upper case', () => {
    expect(isKeyStart(0x41)).toBe(false)
  })
})

describe('isKeyChar', () => {
  it('matches lcalpha, digit, _ - . *', () => {
    for (const ch of 'abcdefghijklmnopqrstuvwxyz0123456789_-.*') {
      expect(isKeyChar(ch.charCodeAt(0))).toBe(true)
    }
  })
  it('rejects upper case', () => {
    expect(isKeyChar(0x41)).toBe(false)
  })
})
