function main(input, sdk) {
  const date = sdk.context.today
  const page = sdk.storage.query('list',{filter:{status:'entry',date},fields:['date'],limit:1})
  return {date,count:page.total}
}
