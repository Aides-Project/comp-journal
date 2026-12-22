import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
import connector from '../component/connector/journal.json' with {type:'json'}

// Trusted project tests only. Real component code runs in the isolated Aides runner.
export function run(id, input, read, context={}) {
  const {script,reads} = connector.operations.find(o=>o.id===id).execution
  const code = readFileSync(new URL('../component/'+script,import.meta.url),'utf8')
  const sdk={context,storage:{query(op,args){
    if(!reads.includes(op)) throw new Error('Undeclared read')
    return read(op,args)
  }}}
  return JSON.parse(JSON.stringify(runInNewContext(code+'\nmain(input,sdk)',{input,sdk},{timeout:1000})))
}
