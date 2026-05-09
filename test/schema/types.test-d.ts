import { expectTypeOf } from 'vitest'

import type { BareItemValueOf, FieldSchema, Schema } from '@/schema/types'

expectTypeOf<BareItemValueOf<'integer'>>().toEqualTypeOf<number>()
expectTypeOf<BareItemValueOf<'decimal'>>().toEqualTypeOf<number>()
expectTypeOf<BareItemValueOf<'string'>>().toEqualTypeOf<string>()
expectTypeOf<BareItemValueOf<'token'>>().toEqualTypeOf<string>()
expectTypeOf<BareItemValueOf<'byteSequence'>>().toEqualTypeOf<Uint8Array>()
expectTypeOf<BareItemValueOf<'boolean'>>().toEqualTypeOf<boolean>()
expectTypeOf<BareItemValueOf<'date'>>().toEqualTypeOf<number>()
expectTypeOf<BareItemValueOf<'displayString'>>().toEqualTypeOf<string>()

// FieldSchema carries its output type via the `extract` return position.
// The phantom field used to expose this was removed; consumers should rely
// on `infer` against `FieldSchema<infer U>` instead of reading any property.
expectTypeOf<FieldSchema<number>>().toMatchTypeOf<{
  readonly extract: (entry: unknown) => number
  readonly optional: boolean
}>()

expectTypeOf<Schema<number>>().toMatchTypeOf<{
  parse: (input: string) => number
  safeParse: (input: string) => unknown
}>()
