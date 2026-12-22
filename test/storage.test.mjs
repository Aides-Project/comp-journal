import test from 'node:test'
import assert from 'node:assert/strict'
import connector from '../component/connector/journal.json' with {type:'json'}
import previous from './fixtures/schema-v1.json' with {type:'json'}
import fixtures from './fixtures/contracts.json' with {type:'json'}

const [journal] = connector.datasets
const sample = fixtures.find(x=>x.operation==='add').input.records[0]
test('The adjacent migration adds only empty tags and leaves source data untouched',()=>{
  const v1 = structuredClone(previous)
  const schema = v1.collections[0].schema
  const {tags, ...old} = sample
  const migrated = {...old}
  assert.equal(journal.migration.from, v1.version)
  assert.equal(journal.version, v1.version+1)
  for (const {collection,add} of journal.migration.changes) {
    assert.equal(collection, 'entries')
    for (const key of add) {
      assert.ok(!(key in old))
      const descriptor = journal.collections[0].schema.properties[key]
      schema.properties[key] = descriptor
      schema.required.push(key)
      migrated[key] = descriptor.default
    }
  }
  schema.required.sort()
  assert.deepEqual(schema.required,[...journal.collections[0].schema.required].sort())
  schema.required = journal.collections[0].schema.required
  assert.deepEqual(v1.collections,journal.collections)
  assert.deepEqual(migrated,{...sample,tags:''})
  assert.equal(old.tags, undefined)
  assert.deepEqual(v1.civilTimes,journal.civilTimes)
})
test('Date is not a primary key and validated time zones stay on each entry',()=>{
  assert.deepEqual(journal.collections[0].unique,['id'])
  assert.deepEqual(journal.civilTimes,[{collection:'entries',date:'date',time:'time',timeZone:'timeZone'}])
  assert.ok(!connector.operations.some(o=>o.effects.some(e=>['delete','outbound','execute'].includes(e))))
  const edit=connector.operations.find(o=>o.id==='edit')
  assert.deepEqual(edit.availability,['view'])
  assert.deepEqual(edit.effects,['update'])
  assert.ok(edit.input.properties.records.items.required.includes('version'))
  assert.ok(edit.input.required.includes('revision'))
})
