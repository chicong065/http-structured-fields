import { bench, describe } from 'vitest'

import { parseDictionary, parseList } from '@/parse'
import { serializeDictionary, serializeList } from '@/serialize'

const cacheControl = parseDictionary('max-age=600, private, must-revalidate, no-cache="set-cookie"')
const acceptCh = parseList('Sec-CH-UA, Sec-CH-UA-Mobile, Sec-CH-UA-Platform')

describe('serializeDictionary cache-control', () => {
  bench('ours', () => {
    serializeDictionary(cacheControl)
  })
})

describe('serializeList accept-ch', () => {
  bench('ours', () => {
    serializeList(acceptCh)
  })
})
