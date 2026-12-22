// Search only saved entries. One field per query, no unbounded script scan.
function main(input, sdk) {
  const value = input.query.trim()
  if (!value || !['title','body','tags','date'].includes(input.field)) throw new Error('Choose a field and text')
  const op = input.field === 'date' ? 'eq' : 'contains'
  return sdk.storage.query('list', {
    filter:{status:'entry'}, where:[{field:input.field,op,value}],
    sort:'date', descending:true, offset:input.offset, limit:20
  })
}
