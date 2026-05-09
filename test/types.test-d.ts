import { expectTypeOf } from 'vitest'

import type { BareItem, Dictionary, InnerList, Item, List, ListEntry, Parameters } from '@/types'

// BareItem is a discriminated union over `type`.
type BareItemTypes = BareItem['type']
expectTypeOf<BareItemTypes>().toEqualTypeOf<
  'integer' | 'decimal' | 'string' | 'token' | 'byteSequence' | 'boolean' | 'date' | 'displayString'
>()

// An integer narrows by discriminant.
const integerExample = { type: 'integer', value: 42 } satisfies BareItem
expectTypeOf(integerExample.value).toEqualTypeOf<number>()

// Item carries type, value, parameters.
expectTypeOf<Item>().toMatchTypeOf<{
  type: 'item'
  value: BareItem
  parameters: Parameters
}>()

// InnerList carries type, value, parameters.
expectTypeOf<InnerList>().toMatchTypeOf<{
  type: 'innerList'
  value: ReadonlyArray<Item>
  parameters: Parameters
}>()

// ListEntry is the discriminated union of Item and InnerList.
expectTypeOf<ListEntry['type']>().toEqualTypeOf<'item' | 'innerList'>()

// List is a ReadonlyArray of ListEntry.
expectTypeOf<List>().toEqualTypeOf<ReadonlyArray<ListEntry>>()

// Dictionary is a ReadonlyMap of string to ListEntry. The runtime object is
// still a real Map, but the public type forbids mutation.
expectTypeOf<Dictionary>().toEqualTypeOf<ReadonlyMap<string, ListEntry>>()

// Parameters is a ReadonlyMap of string to BareItem.
expectTypeOf<Parameters>().toEqualTypeOf<ReadonlyMap<string, BareItem>>()
