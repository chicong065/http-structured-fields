import type { BareItemKind, BareItem, ParseResult } from '@/types'

/** Maps a {@link BareItemKind} to its JS-native value type. */
export type BareItemValueOf<TKind extends BareItemKind> = Extract<BareItem, { type: TKind }>['value']

/**
 * A field schema describes how to extract one value from a parsed Structured
 * Field.
 *
 * The output type `TOutput` is recovered from the schema via `infer` against
 * `FieldSchema<infer U>` (used internally by {@link Schema} builders). It is
 * therefore tracked through the public surface without exposing a phantom
 * field that consumers could accidentally read.
 */
export type FieldSchema<TOutput> = {
  readonly extract: (entry: unknown) => TOutput
  readonly optional: boolean
  readonly defaultValue?: TOutput
}

/** Top-level schema that parses a complete field value. */
export type Schema<TOutput> = {
  parse: (input: string) => TOutput
  safeParse: (input: string) => ParseResult<TOutput>
}
