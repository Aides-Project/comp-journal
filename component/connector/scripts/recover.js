function main(input, sdk) {
  if (!input.show) return {items:[]}
  if (!['draft','trash'].includes(input.folder)) throw new Error('Unknown folder')
  return sdk.storage.query('personal', {
    filter:{status:input.folder}, offset:input.offset, sort:'date', descending:true, limit:20
  })
}
