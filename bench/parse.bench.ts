import { bench, describe } from 'vitest'

import { parseDictionary, parseList, parseItem } from '@/parse'

describe('parseDictionary cache-control', () => {
  bench('ours', () => {
    parseDictionary('max-age=600, private, must-revalidate, no-cache="set-cookie"')
  })
})

describe('parseList accept-ch', () => {
  bench('ours', () => {
    parseList('Sec-CH-UA, Sec-CH-UA-Mobile, Sec-CH-UA-Platform')
  })
})

describe('parseDictionary priority', () => {
  bench('ours', () => {
    parseDictionary('u=1, i')
  })
})

describe('parseItem token with parameter', () => {
  bench('ours', () => {
    parseItem('application/json;q=0.9')
  })
})
