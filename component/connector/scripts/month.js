// Aggregate by stored civil day. Use UTC only to lay out weekdays, never to recalculate an entry date.
function main(input, sdk) {
  const month = input.month.trim() || sdk.context.today.slice(0,7)
  if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(month) || month.startsWith('0000')) throw new Error('Use YYYY-MM')
  const start = month + '-01'
  const date = new Date(start+'T00:00:00Z')
  const first = (date.getUTCDay()+6)%7
  date.setUTCMonth(date.getUTCMonth()+1,0)
  const last = date.getUTCDate()
  const summary = sdk.storage.query('days',{
    filter:{status:'entry'},groupBy:'date',
    where:[{field:'date',op:'gte',value:start},{field:'date',op:'lte',value:month+'-'+last}]
  })
  const marked = new Set(summary.groups.filter(g=>g.count>0).map(g=>g.key))
  const lines = []
  let line = '   '.repeat(first)
  for (let day=1;day<=last;day++) {
    const key = month+'-'+String(day).padStart(2,'0')
    line += String(day).padStart(2,' ')+(marked.has(key)?'•':' ')
    if ((day+first)%7===0 || day===last) {
      // Keep each row at seven fixed-width cells in the native lazy code stack.
      lines.push(line.padEnd(21,' ').replace(/ /g,'\u00a0'))
      line = ''
    }
  }
  return {month,grid:lines.join('\n'),count:summary.total,revision:summary.revision}
}
