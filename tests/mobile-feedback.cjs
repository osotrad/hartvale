const assert=require('node:assert/strict')

module.exports=async page=>{
 const client=await page.context().newCDPSession(page)
 const touch=(type,x,y)=>client.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]})
 const slot=page.locator('[data-team="1"]')
 for(const ar of [false,true]){
  await page.evaluate(ar=>{
   const check=(ok,what)=>{if(!ok)throw Error(what+' · '+$('toast').textContent)}
   const message=s=>check($('toast').textContent.includes(s),s)
   startConfig({mode:0,map:0,rivals:3,lord:1,difficulty:2,fog:false})
   show('volume')
   if(arabic!==ar)action('language')
   check($('panel').querySelector('[data-a="music:1"]').getAttribute('aria-label')===
    (ar?'رفع صوت الموسيقى':'Raise music volume'),'Volume label')
   for(const b of g.b)if(b.k===8)b.active=false
   g.add(8,1000,1000,g.foe.red).lv=3
   g.record('Redspire marches · 2 troops via Amber Fields',g.side(2).lord)
   show('raid')
   const report=$('panel').innerText
   check(report.includes(ar?'ثكنة واحدة':'1 barracks'),'Barracks count '+report)
   check(report.includes(rivalLabel(2))&&report.includes(ar?'جنديان':'2 soldiers'),'March '+report)
   selection={k:14,red:false,hp:170,max:170,lv:1,active:false}
   show('building')
   check($('panel').innerText.includes(ar?'عامل واحد':'1 worker'),'Staff')
   show('orders')
   g.truce=g.t+12;action('volley');message('0:12')
   check(mode!=='volley','Truce')
   g.truce=0;g.volley=g.t+35;action('volley');message('0:35')
   g.volley=0;g.stock[7]=4;action('volley');message('4 / 15')
   g.stock[7]=15;action('volley');g.truce=g.t+10;tap({x:500,y:500})
   check(g.stock[7]===15&&!mode,'Truce recheck')
   g.truce=0
   g.config.fog=true
   const target={x:1500,y:100}
   const a=g.unit(0,1500,100,true),b=g.unit(0,1510,100,true)
   a.exposed=true;b.exposed=false
   action('volley');tap(target)
   message(ar?'عدو واحد':'1 enemy')
   check(b.hp<b.max,'Hidden target')
   a.exposed=false;g.volley=0;g.stock[7]=15;action('volley');tap(target)
   message(ar?'لا إصابات مرئية':'No visible hits')
   mode='place';pick=16;tap({x:0,y:0});render()
   check(rejectedSite&&rejectedSite.x===0,'Placement marker')
   cancel();check(!rejectedSite,'Marker cleanup')
   closePanel();selectUnits(g.soldiers);hud()
  },ar)
  await slot.tap()
  const before=await page.evaluate(()=>g.groups[1].slice())
  assert(before.length>1)
  await page.evaluate(()=>selectUnits([g.soldiers[0]]))
  const box=await slot.boundingBox(),x=box.x+box.width/2,y=box.y+box.height/2
  await touch('touchStart',x,y)
  await touch('touchMove',x+160,y)
  await page.waitForTimeout(510)
  await touch('touchEnd')
  assert.deepEqual(await page.evaluate(()=>g.groups[1]),before)
  await touch('touchStart',x,y)
  await page.waitForFunction(()=>g.groups[1].length===1,null,{timeout:3000})
  await touch('touchEnd')
  await page.evaluate(()=>selectUnits([]))
  await page.keyboard.press('Control+1')
  assert.equal(await page.evaluate(()=>g.groups[1].length),1)
  await slot.press('Enter')
  assert(await page.evaluate(()=>chosen().length===1&&chosen()[0].id===g.groups[1][0]))
 }
 await client.detach()
 console.log('E4 mobile feedback, fog-safe volley results, squad hold cancellation and keyboard recall passed')
}
