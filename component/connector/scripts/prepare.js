// Use UTC only as an arithmetic grid for date-only strings. Never read the machine clock.
function shiftDay(day, delta) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || !Number.isSafeInteger(delta)) throw new Error('Invalid calendar date')
  const date = new Date(day + 'T00:00:00Z')
  if (!Number.isFinite(date.getTime()) || date.toISOString().slice(0,10) !== day) throw new Error('Invalid calendar date')
  date.setUTCDate(date.getUTCDate() + delta)
  const result = date.toISOString()
  if (!/^\d{4}-/.test(result) || result.startsWith('0000')) throw new Error('Unsupported date range')
  return result.slice(0,10)
}

function main(input, sdk) {
  const {today, now, timeZone, offsetMinutes} = sdk.context
  const relative = input.daysFromToday !== undefined
  if (relative === !!input.date) throw new Error('Choose one journal day')
  if (input.timeZone && input.timeZone !== timeZone && (relative || !input.time)) {
    throw new Error('Confirm date and time in that region')
  }
  const date = relative ? shiftDay(today,input.daysFromToday) : input.date
  const time = input.time || new Date(Date.parse(now)+offsetMinutes*60000).toISOString().slice(11,16)
  if (!input.title.trim() || !input.body.trim()) throw new Error('Check the title and text')
  const record = {id:input.id, date, time, timeZone:input.timeZone || timeZone,
    title:input.title, body:input.body, tags:input.tags || '', status:'entry'}
  // Read no journal text on the write path. Storage checks UUID uniqueness and civil time.
  const page = sdk.storage.query('list',{filter:{status:'entry'},ids:[input.id],fields:['id'],limit:1})
  if (page.items.length) throw new Error('Check the existing receipt')
  return {proposal:{operation:'append',input:{revision:page.revision,records:[record]}}}
}
