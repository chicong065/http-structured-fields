import { readFileSync, readdirSync } from 'node:fs'
import { join } from 'node:path'

import { describe, expect, it } from 'vitest'

import { SerializeError } from '@/errors'
import { serializeDictionary, serializeItem, serializeList } from '@/serialize'
import type { BareItem, Dictionary, InnerList, Item, List, ListEntry, Parameters } from '@/types'

const FIXTURES_DIR = join(__dirname, '..', 'fixtures', 'httpwg')
const SERIALIZATION_DIR = join(FIXTURES_DIR, 'serialisation-tests')

/**
 * Bare item shapes found in the httpwg corpus.
 *
 * The corpus encodes each variant as one of:
 *
 * - a plain JSON `number` (an integer with no decimal point)
 * - a plain JSON `boolean`
 * - a plain JSON `string` (an sf-string)
 * - `{ __decimal__: number }` (injected by the preprocessor below)
 * - `{ __type: 'token', value: string }`
 * - `{ __type: 'binary', value: string }` where `value` is base32-encoded bytes
 * - `{ __type: 'date', value: number }`
 * - `{ __type: 'displaystring', value: string }`
 *
 * `JSON.parse` cannot distinguish `1` from `1.0`, so the preprocessor below
 * wraps every decimal literal in a tagged object before parsing.
 */
type CorpusBareItem =
  | number
  | boolean
  | string
  | { __decimal__: number }
  | { __type: 'token'; value: string }
  | { __type: 'binary'; value: string }
  | { __type: 'date'; value: number }
  | { __type: 'displaystring'; value: string }

type CorpusParameters = Array<[string, CorpusBareItem]>
type CorpusItem = [CorpusBareItem, CorpusParameters]
/** An inner list. The first element is an array of corpus items. */
type CorpusInnerList = [Array<CorpusItem>, CorpusParameters]
type CorpusListEntry = CorpusItem | CorpusInnerList
type CorpusList = Array<CorpusListEntry>
type CorpusDictionaryEntry = [string, CorpusListEntry]
type CorpusDictionary = Array<CorpusDictionaryEntry>

type CorpusCase = {
  name: string
  raw?: string[]
  header_type: 'item' | 'list' | 'dictionary'
  expected?: CorpusItem | CorpusList | CorpusDictionary | null
  must_fail?: boolean
  can_fail?: boolean
  canonical?: string[]
}

/**
 * Wraps every unquoted decimal number literal (one that contains a `.`) in
 * `{"__decimal__": <value>}` so the parsed JSON preserves the distinction
 * between integers and decimals.
 *
 * Without this, `1` and `1.0` both become the JS number `1` after
 * `JSON.parse`, and the conformance suite cannot tell which RFC type the
 * fixture intended.
 *
 * String literals are passed through verbatim so decimal-looking text inside
 * `"..."` is not affected.
 */
function tagDecimalsInJson(text: string): string {
  let result = ''
  let i = 0

  while (i < text.length) {
    const ch = text[i]!

    if (ch === '"') {
      // String literal: copy verbatim until the closing (unescaped) quote.
      result += ch
      i++
      while (i < text.length) {
        const sc = text[i]!
        result += sc
        if (sc === '\\') {
          i++
          if (i < text.length) {
            result += text[i]!
            i++
          }
        } else {
          i++
          if (sc === '"') break
        }
      }
    } else if (ch === '-' || (ch >= '0' && ch <= '9')) {
      // Potential number literal: collect the full token.
      let num = ''
      if (ch === '-') {
        num += ch
        i++
      }
      while (i < text.length && text[i]! >= '0' && text[i]! <= '9') {
        num += text[i]!
        i++
      }
      if (i < text.length && text[i] === '.') {
        // Decimal number: collect fractional digits.
        num += text[i]!
        i++
        while (i < text.length && text[i]! >= '0' && text[i]! <= '9') {
          num += text[i]!
          i++
        }
        result += `{"__decimal__":${num}}`
      } else {
        result += num
      }
    } else {
      result += ch
      i++
    }
  }

  return result
}

const BASE32_CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ234567'

/** Decodes a corpus base32 binary value into raw bytes. */
function decodeBase32(s: string): Uint8Array {
  const stripped = s.replace(/=+$/, '')
  const output: number[] = []
  let bits = 0
  let value = 0
  for (const ch of stripped) {
    const idx = BASE32_CHARS.indexOf(ch)
    if (idx === -1) {
      throw new Error(`Invalid base32 character: ${ch}`)
    }
    value = (value << 5) | idx
    bits += 5
    if (bits >= 8) {
      output.push((value >>> (bits - 8)) & 0xff)
      bits -= 8
    }
  }
  return new Uint8Array(output)
}

/**
 * Translates a corpus bare item into the library's tagged object form.
 */
function corpusBareItemToLib(value: CorpusBareItem): BareItem {
  if (typeof value === 'boolean') {
    return { type: 'boolean', value }
  }
  if (typeof value === 'number') {
    // Plain JSON number with no decimal point. By the preprocessor's contract
    // this can only be an integer.
    return { type: 'integer', value }
  }
  if (typeof value === 'string') {
    return { type: 'string', value }
  }
  if ('__decimal__' in value) {
    return {
      type: 'decimal',
      value: (value as { __decimal__: number }).__decimal__,
    }
  }
  if (value.__type === 'token') {
    return { type: 'token', value: value.value }
  }
  if (value.__type === 'binary') {
    return { type: 'byteSequence', value: decodeBase32(value.value) }
  }
  if (value.__type === 'date') {
    return { type: 'date', value: value.value }
  }
  return { type: 'displayString', value: value.value }
}

function corpusParametersToLib(params: CorpusParameters): Parameters {
  const map = new Map<string, BareItem>()
  for (const [name, value] of params) {
    map.set(name, corpusBareItemToLib(value))
  }
  return map
}

function corpusItemToLib(value: CorpusItem): Item {
  return {
    type: 'item',
    value: corpusBareItemToLib(value[0]),
    parameters: corpusParametersToLib(value[1]),
  }
}

function corpusInnerListToLib(value: CorpusInnerList): InnerList {
  return {
    type: 'innerList',
    value: value[0].map(corpusItemToLib),
    parameters: corpusParametersToLib(value[1]),
  }
}

/**
 * Disambiguates between a {@link CorpusItem} and a {@link CorpusInnerList}.
 *
 * - A `CorpusInnerList` is `[Array<CorpusItem>, CorpusParameters]`. Its first
 *   element is always a plain JS `Array`.
 * - A `CorpusItem` is `[CorpusBareItem, CorpusParameters]`. Its first element
 *   is always a scalar or a tagged object (`__type` / `__decimal__`), never
 *   a plain `Array`.
 *
 * `Array.isArray(first)` is therefore sufficient to choose between them.
 */
function corpusListEntryToLib(value: CorpusListEntry): ListEntry {
  const first = value[0]
  if (Array.isArray(first)) {
    return corpusInnerListToLib(value as CorpusInnerList)
  }
  return corpusItemToLib(value as CorpusItem)
}

function corpusListToLib(value: CorpusList): List {
  return value.map(corpusListEntryToLib)
}

function corpusDictionaryToLib(value: CorpusDictionary): Dictionary {
  const dict = new Map<string, ListEntry>()
  for (const [name, entry] of value) {
    dict.set(name, corpusListEntryToLib(entry))
  }
  return dict
}

/**
 * Loads every corpus case for the serialize-direction conformance suite.
 *
 * Pulls in two sets:
 *
 * 1. The top-level fixture files (which include canonical roundtrip data).
 * 2. The `serialisation-tests/` subdirectory (serialize-only cases).
 */
function loadCases(): Array<{ file: string; case: CorpusCase }> {
  const cases: Array<{ file: string; case: CorpusCase }> = []

  function scanDir(dir: string, prefix: string): void {
    const entries = readdirSync(dir, { withFileTypes: true })
    for (const entry of entries) {
      if (entry.isDirectory()) {
        scanDir(join(dir, entry.name), `${prefix}${entry.name}/`)
      } else if (entry.name.endsWith('.json')) {
        const path = join(dir, entry.name)
        const rawText = readFileSync(path, 'utf8')
        // Preprocess to preserve decimal-number information before JSON.parse
        // strips the trailing ".0" from whole-number decimals.
        const tagged = tagDecimalsInJson(rawText)
        const content = JSON.parse(tagged) as CorpusCase[]
        const fileLabel = `${prefix}${entry.name}`
        for (const c of content) cases.push({ file: fileLabel, case: c })
      }
    }
  }

  for (const entry of readdirSync(FIXTURES_DIR, { withFileTypes: true })) {
    if (entry.isFile() && entry.name.endsWith('.json')) {
      const path = join(FIXTURES_DIR, entry.name)
      const rawText = readFileSync(path, 'utf8')
      const tagged = tagDecimalsInJson(rawText)
      const content = JSON.parse(tagged) as CorpusCase[]
      for (const c of content) cases.push({ file: entry.name, case: c })
    }
  }

  scanDir(SERIALIZATION_DIR, 'serialisation-tests/')

  return cases
}

const allCases = loadCases()

describe('httpwg conformance, serialize direction', () => {
  for (const { file, case: testCase } of allCases) {
    // A valid serialize test case must have `expected` (the value to serialize).
    // `must_fail` cases without `expected` are parse-only failures, so skip them.
    if (!testCase.expected) continue

    // For top-level (non-serialisation-tests) fixtures, only run cases that
    // also carry a `canonical` or `raw` field so we know the expected wire
    // form. Skip cases that are parse-only and lack a serialize target.
    const isSerializationTest = file.startsWith('serialisation-tests/')
    if (!isSerializationTest && !testCase.must_fail) {
      if (!testCase.canonical && !testCase.raw) continue
    }

    const title = `${file} :: ${testCase.name}`

    it(title, () => {
      const run = (): string => {
        if (testCase.header_type === 'item') {
          const item = corpusItemToLib(testCase.expected as CorpusItem)
          return serializeItem(item)
        }
        if (testCase.header_type === 'list') {
          return serializeList(corpusListToLib(testCase.expected as CorpusList))
        }
        return serializeDictionary(corpusDictionaryToLib(testCase.expected as CorpusDictionary))
      }

      if (testCase.must_fail) {
        expect(run).toThrow(SerializeError)
        return
      }

      let actual: string
      try {
        actual = run()
      } catch (error) {
        if (testCase.can_fail) return
        throw error
      }

      const expectedWire = (testCase.canonical ?? testCase.raw ?? []).join(', ')
      expect(actual).toBe(expectedWire)
    })
  }
})
