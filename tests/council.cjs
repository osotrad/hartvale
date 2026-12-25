const assert=require('node:assert/strict')

module.exports=async page=>{
 const tap=a=>page.locator('#panel [data-a="'+a+'"]').tap()
 const panel=page.locator('#panel')
 await page.setViewportSize({width:640,height:360})
 for(const ar of [false,true]){
  await page.evaluate(ar=>{
   startConfig({mode:0,map:0,rivals:1,lord:1,difficulty:2,fog:false})
   show('orders')
   if(arabic!==ar)action('language')
   if(!$('panel').innerText.includes(ar?'دون قتله':'cannot kill'))throw Error('Missing volley rule')
   g.stock[6]=4;g.stock[3]=0;g.tasks=9
   g.add(3,963,1040);g.add(14,564,1510);g.harvest()
   show('council');announce()
  },ar)
  assert((await page.locator('#toast').textContent()).includes(ar?'افتح المجلس':'Open the council'))
  assert((await panel.innerText()).includes(ar?'تخصيص عامل للبستان':'Reserve one orchard worker'))
  assert(await panel.evaluate(el=>el.scrollWidth<=el.clientWidth+1))
  await tap('orchard:1')
  assert(await page.evaluate(()=>g.count(14)===1&&!g.count(3)&&!g.stock[3]&&save()))
  await page.evaluate(()=>{g=restore();show('council')})
  assert(await page.evaluate(()=>g.orchardId&&g.count(14)===1))
  await tap('orchard:0')
  assert(await page.evaluate(()=>!g.orchardId&&!g.count(14)&&g.count(3)===1))
  await page.evaluate(()=>{
   g.stock[6]=6;g.stock[0]=8
   g.add(7,717,1083);g.staff();show('council')
  })
  await tap('foodBuy')
  assert(await page.evaluate(()=>g.stock[0]===8&&!g.stock[3]))
  await page.evaluate(()=>{g.stock[0]=9})
  await tap('foodBuy')
  assert(await page.evaluate(()=>g.stock[0]===0&&g.stock[3]===10))
  assert.equal(await panel.locator('[data-a=foodBuy]').count(),0)
 }
 console.log('English and Arabic council priority, saved worker and paid food shortcut passed')
}
