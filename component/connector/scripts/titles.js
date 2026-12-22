function main(input, sdk) {
  const date = sdk.context.today
  const page = sdk.storage.query('list',{filter:{status:'entry',date},fields:['time','title'],limit:5})
  return {items:page.items.map(({time,title})=>({time,title}))}
}
