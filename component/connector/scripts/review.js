function main(input, sdk) {
  if (!input.date) throw new Error('Select one local date')
  const filter = {date:input.date,status:'entry'}
  const fields = ['id','version','date','time','timeZone','title','tags']
  const offset = input.offset || 0
  const start = input.character || 0
  if ((offset || start) && input.revision === undefined) throw new Error('Pin the observed revision')
  if (start && !input.includeText) throw new Error('Select an entry for reading')
  if (input.includeText) fields.push('body')
  const args = {filter,fields:fields.concat('status'),offset,limit:1}
  if (input.revision !== undefined) args.revision = input.revision
  if (input.id) args.ids = [input.id]
  if (input.query) {
    const field = input.field || 'title'
    if (!['title','tags','body'].includes(field) || !input.query.trim()) throw new Error('Check the search field')
    args.where = [{field,op:'contains',value:input.query.trim()}]
  }
  const page = sdk.storage.query('list',args)
  if (input.revision !== undefined && input.revision !== page.revision) throw new Error('Review revision changed')
  const result = {date:input.date,revision:page.revision,total:page.total,items:[]}
  if (offset + 1 < page.total) result.nextOffset = offset + 1
  for (const row of page.items) {
    if (row.status !== 'entry' || row.date !== input.date || (input.id && row.id !== input.id)) {
      throw new Error('Unexpected journal entry')
    }
    const item = {}
    for (const key of fields) item[key] = row[key]
    if (input.includeText) {
      const text = Array.from(row.body)
      item.body = text.slice(start,start+600).join('')
      if (start + 600 < text.length) result.nextCharacter = start + 600
    }
    result.items.push(item)
  }
  return result
}
