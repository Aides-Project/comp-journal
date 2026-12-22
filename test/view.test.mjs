import test from 'node:test'
import assert from 'node:assert/strict'
import view from '../component/views/journal.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import {run} from './script.mjs'

test('Every editor pins the source revision, identity, version and separate draft fields',()=>{
  assert.equal(view.presentationVersion,4)
  assert.deepEqual(Object.keys(en).sort(),Object.keys(zh).sort())
  for (const [,key] of JSON.stringify(view).matchAll(/@l10n:([.a-zA-Z0-9_-]+)/g)) assert.ok(en[key] && zh[key])
  const nodes=root=>root.flatMap(n=>[n,...nodes(n.children||[])])
  const controls=nodes(view.layout)
  assert.ok(controls.some(n=>n.type==='calendar'))
  for (const action of view.actions) {
    const prefix=action.id.split('-')[0]
    const row=action.input.records[0]
    assert.equal(action.input.revision,'$data.'+(prefix==='new'?'entries':prefix)+'.revision')
    assert.equal(row.id,prefix==='new'?'$new.id':'$row.id')
    assert.equal(row.version,prefix==='new'?undefined:'$row.version')
    for(const field of ['title','body','tags','date','time','timeZone']){
      const input = controls.find(n=>n.id===prefix+'-'+field)
      assert.equal(row[field],'$state.'+input.id)
      if (field==='body') assert.equal(input.type,'multiline')
      if(prefix!=='new') assert.equal(input.initialField,field)
    }
  }
})
test('Title, text, tags and exact day searches stay in saved entries',()=>{
  for(const field of ['title','body','tags','date']){
    const query=field==='date'?'2026-03-08':'birds'
    const got=run('search',{field,query,offset:20},(op,args)=>({op,args}))
    assert.equal(got.op,'list')
    assert.deepEqual(got.args.filter,{status:'entry'})
    assert.deepEqual(got.args.where,[{field,op:field==='date'?'eq':'contains',value:query}])
    assert.equal(got.args.offset,20)
    assert.equal(got.args.limit,20)
  }
  assert.throws(()=>run('search',{field:'status',query:'draft'},assert.fail))
})
test('Private folders are opt-in and recover through the versioned edit path',()=>{
  assert.deepEqual(run('recover',{show:false},assert.fail),{items:[]})
  for(const folder of ['draft','trash']){
    const got=run('recover',{show:true,folder,offset:0},(op,args)=>({op,args}))
    assert.equal(got.op,'personal')
    assert.equal(got.args.filter.status,folder)
  }
  assert.deepEqual(view.actions.filter(a=>a.id.startsWith('private-')).map(a=>a.input.records[0].status),['draft','entry','trash'])
})
test('Monthly grid starts on Monday and counts all entries including leap day',()=>{
  const month=run('month',{month:''},(op,args)=>{
    assert.equal(op,'days')
    assert.equal(args.groupBy,'date')
    assert.equal(args.filter.status,'entry')
    assert.equal(args.where[0].value,'2024-02-01')
    assert.equal(args.where[1].value,'2024-02-29')
    return {groups:[{key:'2024-02-29',count:700}],total:700,revision:5}
  },{today:'2024-02-02'})
  assert.equal(month.count,700)
  assert.equal(month.grid.split('\n').length,5)
  assert.equal(month.grid.indexOf('1'),10)
  assert.ok(month.grid.split('\n').every(line=>line.length===21))
  assert.ok(month.grid.trimEnd().endsWith('29•'))
  assert.throws(()=>run('month',{month:'2026-13'},assert.fail))
})
