import test from 'node:test'
import assert from 'node:assert/strict'
import {run} from './script.mjs'
import connector from '../component/connector/journal.json' with {type:'json'}
import view from '../component/views/journal.json' with {type:'json'}
import widget from '../component/widgets/today.json' with {type:'json'}
import preview from './preview.json' with {type:'json'}

const [entry] = preview.entries.items
const clock = {today:'2026-03-09',timeZone:'America/New_York',offsetMinutes:-240,now:'2026-03-09T04:12:00Z'}
const request = {daysFromToday:-1,id:entry.id,title:entry.title,body:entry.body}
test('Backdate across DST by civil day. Preparation reads no text and proposes only a create',()=>{
  const proposed=run('prepare',request,(op,args)=>{
    assert.equal(op,'list')
    assert.equal(JSON.stringify(args.fields),'["id"]')
    assert.equal(args.ids[0],entry.id)
    return {revision:18,items:[]}
  },clock)
  assert.deepEqual(proposed,{proposal:{operation:'append',input:{revision:18,records:[{
    id:entry.id,title:entry.title,body:entry.body,date:'2026-03-08',time:'00:12',
    timeZone:clock.timeZone,status:'entry',tags:''
  }]}}})
  assert.throws(()=>run('prepare',{...request,date:entry.date},assert.fail,clock),/one journal day/)
  assert.throws(()=>run('prepare',{...request,timeZone:'Asia/Shanghai'},assert.fail,clock),/Confirm date/)
  assert.throws(()=>run('prepare',request,()=>({items:[entry]}),clock),/receipt/)
  assert.throws(()=>run('prepare',request,()=>{throw Error('revoked')},clock),/revoked/)
})
test('Chat review is scoped to one selected date, emits bounded text and pins pagination',()=>{
  const full = {...entry,body:'🌸'.repeat(600)+'尾',private:'other'}
  const read=(op,args)=>{
    assert.equal(op,'list')
    assert.equal(args.filter.date,entry.date)
    assert.equal(args.filter.status,'entry')
    assert.equal(args.limit,1)
    return {revision:4,items:[full],total:2}
  }
  const metadata=run('review',{date:entry.date},read)
  assert.equal(metadata.items[0].body,undefined)
  assert.equal(metadata.items[0].private,undefined)
  assert.equal(metadata.nextOffset,1)
  const input={date:entry.date,includeText:true}
  const first=run('review',input,read)
  assert.equal(first.nextCharacter,600)
  const last=run('review',{...input,character:first.nextCharacter,revision:4},(op,args)=>{
    assert.equal(args.revision,4)
    return read(op,args)
  })
  assert.equal(first.items[0].body+last.items[0].body,full.body)
  assert.throws(()=>run('review',{},assert.fail))
  assert.throws(()=>run('review',{...input,offset:1},assert.fail),/revision/)
})
test('Only a separate tap can request titles. No body or tags reach the widget',()=>{
  assert.deepEqual(widget.dataSources.map(s=>s.operation),['today'])
  assert.deepEqual(widget.actions.map(s=>s.operation),['titles'])
  for(const today of ['2026-03-08','2026-03-09']){
    const got=run('today',{},(op,args)=>{
      assert.equal(args.filter.date,today)
      assert.equal(args.filter.status,'entry')
      assert.equal(JSON.stringify(args.fields),'["date"]')
      return {total:today===entry.date?2:0,items:[entry]}
    },{today})
    assert.deepEqual(got,{date:today,count:today===entry.date?2:0})
  }
  const selected=run('titles',{},(op,args)=>{
    assert.equal(JSON.stringify(args.fields),'["time","title"]')
    return {items:[entry]}
  },clock)
  assert.deepEqual(selected.items,[{time:entry.time,title:entry.title}])
  assert.throws(()=>run('today',{},()=>{throw Error('denied')},clock),/denied/)
})
test('Scope reads, references and writes by caller and data class',()=>{
  const agent=connector.operations.filter(op=>op.availability.includes('agent'))
  assert.deepEqual(agent.map(o=>o.id),['prepare','append','review'])
  assert.deepEqual(agent[1].effects,['create'])
  assert.deepEqual(agent[1].input.properties.records.items.properties.status.enum,['entry'])
  for(const op of connector.operations) {
    assert.ok(!op.availability.includes('automation'))
    if(op.execution.adapter==='javascript'&&op.id!=='recover')assert.deepEqual(op.execution.reads,[op.id==='month'?'days':'list'])
  }
  const list=connector.operations.find(o=>o.id==='list').input
  assert.deepEqual(list.properties.filter.properties.status.enum,['entry'])
  const walk=nodes=>nodes.flatMap(n=>[n,...walk(n.children||[])])
  const ref=walk(view.layout).filter(n=>n.reference)
  assert.equal(ref.length,1)
  assert.equal(ref[0].source,'entries')
  assert.deepEqual(ref[0].reference,['date','time','timeZone','title'])
})
