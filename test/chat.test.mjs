import test from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {cpSync,mkdtempSync,rmSync,writeFileSync} from 'node:fs'
import {tmpdir} from 'node:os'
import {join} from 'node:path'
import {run} from './script.mjs'
import view from '../component/views/journal.json' with {type:'json'}
import widget from '../component/widgets/today.json' with {type:'json'}
import en from '../component/locales/en.json' with {type:'json'}
import zh from '../component/locales/zh-Hans.json' with {type:'json'}
import preview from './preview.json' with {type:'json'}

const [card] = view.chat
const [first,second] = preview.entries.items
const date = first.date

test('The Journal card uses only date and count with bilingual source, fields and empty state',()=>{
  assert.deepEqual(view.chat,[{
    mode:'summary',connector:'journal',operation:'review',layout:'text',fields:['date','total']
  }])
  assert.equal(widget.chat,undefined)
  const keys = ['connector.journal.name', ...card.fields.map(k=>'field.'+k),view.emptyState.slice(6)]
  assert.deepEqual(keys.map(k=>en[k]),['Journal','Local date','Matching saved entries','No matching saved entries.'])
  assert.deepEqual(keys.map(k=>zh[k]),['日记','本地日期','匹配的已保存日记篇数','没有匹配的已保存日记。'])
})

test('A day counts saved matches across pages, excluding private folders and adjacent days',()=>{
  const data = [first,second,{...first,status:'draft'},{...first,status:'trash'},{...first,date:'2026-03-09'}]
  function read(op,args) {
    assert.equal(op,'list')
    assert.equal(args.filter.status,'entry')
    assert.equal(args.limit,1)
    const matches = data.filter(row=>Object.entries(args.filter).every(([k,v])=>row[k]===v) &&
      (args.where || []).every(condition=>row[condition.field].includes(condition.value)))
    return {revision:3, total:matches.length, items:matches.slice(args.offset,args.offset+1)}
  }
  const summary = result=>Object.fromEntries(card.fields.map(k=>[k,result[k]]))
  const day = run('review',{date},read)
  assert.deepEqual(summary(day),{date,total:2})
  assert.equal(day.items[0].body,undefined)
  assert.equal(day.items[0].status,undefined)
  assert.equal(day.nextOffset,1)
  const next = run('review',{date,offset:day.nextOffset,revision:day.revision},read)
  assert.equal(next.items[0].id,second.id)
  assert.deepEqual(summary(next),{date,total:2})
  const narrowed = run('review',{date,query:'birds',field:'tags',includeText:true},read)
  assert.equal(narrowed.items[0].body,first.body)
  assert.deepEqual(summary(narrowed),{date,total:1})
  assert.deepEqual(summary(run('review',{date:'2026-03-07'},read)),{date:'2026-03-07',total:0})
})

test('Revocation and mismatched day, folder, record or revision cannot become a result',()=>{
  for(const status of ['draft','trash',undefined]) {
    assert.throws(()=>run('review',{date},()=>({items:[{...first,status}]})),/Unexpected/)
  }
  const read = ()=>({items:[first],revision:3,total:1})
  assert.throws(()=>run('review',{date:'2026-03-07'},read),/Unexpected/)
  assert.throws(()=>run('review',{date,id:second.id},read),/Unexpected/)
  assert.throws(()=>run('review',{date,revision:2},read),/revision changed/)
  for (const reason of ['revoked','expired']) {
    assert.throws(()=>run('review',{date},()=>{throw new Error(reason)}),{message:reason})
  }
})

test('CLI refuses private fields, View-only sources and automatic calls',t=>{
  const dir = mkdtempSync(join(tmpdir(),'journal-card-'))
  t.after(()=>rmSync(dir,{recursive:true,force:true}))
  const path = join(dir,'component')
  cpSync(new URL('../component',import.meta.url),path,{recursive:true})
  function inspect(change) {
    writeFileSync(join(path,'views/journal.json'),JSON.stringify({...view,chat:[{...card,...change}]}))
    const cli = process.env.AIDES_COMPONENT_CLI || '.aides-tools/cli/index.mts'
    const result = spawnSync(process.execPath,[cli,'inspect',path,'--json'],{encoding:'utf8'})
    assert.equal(result.status,change ? 1 : 0,result.stderr)
    return JSON.parse(change ? result.stderr : result.stdout)
  }
  assert.deepEqual(inspect().hostRequirements,{chatSummary:1})
  for (const change of [
    ...['body','title','tags','id','status'].map(key=>({fields:['items.'+key]})),
    {operation:'recover'}, {operation:'list'}, {connector:'other'}, {input:{includeText:true}}
  ]) assert.match(inspect(change).field,/^views\/journal\.json#\/chat\/0/)
})
