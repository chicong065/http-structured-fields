const assert = require('node:assert/strict')
const sf = require('../dist/index.cjs')

assert.equal(typeof sf.parseItem, 'function')
assert.equal(typeof sf.parseList, 'function')
assert.equal(typeof sf.parseDictionary, 'function')
assert.equal(typeof sf.safeParseItem, 'function')
assert.equal(typeof sf.serializeItem, 'function')
assert.equal(typeof sf.serializeList, 'function')
assert.equal(typeof sf.serializeDictionary, 'function')
assert.equal(typeof sf.integer, 'function')
assert.equal(typeof sf.token, 'function')
assert.equal(sf.ParseError.name, 'ParseError')

const parsed = sf.parseDictionary('max-age=600, private')
assert.ok(parsed.has('max-age'))

const serialized = sf.serializeItem(sf.itemConstruct(sf.token('foo')))
assert.equal(serialized, 'foo')

console.log('CJS smoke test passed')
