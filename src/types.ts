import type { ParseError } from '@/errors'

/**
 * The atomic value carried inside an Item or Inner List entry.
 *
 * Each variant is a tagged plain object. The `type` discriminator lets TypeScript
 * narrow the `value` field exhaustively in a `switch` or chained `if`.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.3 | RFC 9651 section 3.3}
 */
export type BareItem =
  | IntegerBareItem
  | DecimalBareItem
  | StringBareItem
  | TokenBareItem
  | ByteSequenceBareItem
  | BooleanBareItem
  | DateBareItem
  | DisplayStringBareItem

/** The `type` discriminator of a {@link BareItem}. */
export type BareItemKind = BareItem['type']

/** Integer variant of {@link BareItem}. */
export type IntegerBareItem = { type: 'integer'; value: number }
/** Decimal variant of {@link BareItem}. */
export type DecimalBareItem = { type: 'decimal'; value: number }
/** String variant of {@link BareItem}. */
export type StringBareItem = { type: 'string'; value: string }
/** Token variant of {@link BareItem}. */
export type TokenBareItem = { type: 'token'; value: string }
/** Byte Sequence variant of {@link BareItem}. */
export type ByteSequenceBareItem = { type: 'byteSequence'; value: Uint8Array }
/** Boolean variant of {@link BareItem}. */
export type BooleanBareItem = { type: 'boolean'; value: boolean }
/** Date variant of {@link BareItem}. Value is integer seconds since the epoch. */
export type DateBareItem = { type: 'date'; value: number }
/** Display String variant of {@link BareItem}. */
export type DisplayStringBareItem = { type: 'displayString'; value: string }

/**
 * Ordered map of name to BareItem.
 *
 * Exposed as `ReadonlyMap` so consumers cannot mutate parser output. The
 * underlying object is a real `Map` at runtime, so iteration order is
 * preserved (matching the spec's "ordered map" contract: insertion order is
 * kept, later writes to an existing key keep the original position).
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.1.2 | RFC 9651 section 3.1.2}
 */
export type Parameters = ReadonlyMap<string, BareItem>

/**
 * A BareItem plus its Parameters.
 *
 * Carries `type: 'item'` so `ListEntry` is a clean discriminated union
 * with `InnerList`.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.3 | RFC 9651 section 3.3}
 */
export type Item = {
  type: 'item'
  value: BareItem
  parameters: Parameters
}

/**
 * An ordered list of Items, with its own Parameters.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.1.1 | RFC 9651 section 3.1.1}
 */
export type InnerList = {
  type: 'innerList'
  value: ReadonlyArray<Item>
  parameters: Parameters
}

/**
 * A List entry is either an Item or an InnerList.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.1 | RFC 9651 section 3.1}
 */
export type ListEntry = Item | InnerList

/**
 * Top-level List type.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.1 | RFC 9651 section 3.1}
 */
export type List = ReadonlyArray<ListEntry>

/**
 * Top-level Dictionary type.
 *
 * Exposed as `ReadonlyMap` for the same reason as {@link Parameters}.
 *
 * @see {@link https://www.rfc-editor.org/rfc/rfc9651#section-3.2 | RFC 9651 section 3.2}
 */
export type Dictionary = ReadonlyMap<string, ListEntry>

/**
 * The result of a non-throwing parse operation.
 *
 * `ok: true` carries the parsed value; `ok: false` carries the
 * {@link ParseError} that the throwing variant would have raised. The
 * discriminant is checked first so TypeScript can narrow the union safely:
 *
 * ```ts
 * const result = safeParseDictionary(input)
 * if (result.ok) {
 *   // result.value is Dictionary
 * } else {
 *   // result.error is ParseError
 * }
 * ```
 *
 * Used by `safeParseItem`, `safeParseList`, `safeParseDictionary`, and the
 * schema layer's `safeParse`.
 */
export type ParseResult<T> = { ok: true; value: T } | { ok: false; error: ParseError }
