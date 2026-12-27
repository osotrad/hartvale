const assert=require('node:assert/strict')
module.exports=async page=>{
 const val=s=>page.evaluate(s)
 const tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
 for(const ar of [true,false]){
  await val(`startConfig({mode:0,map:0,lord:0,difficulty:2,fog:true})
   selectUnits(g.soldiers.slice(0,1))
   if(arabic!==${ar})action('language')`)
  for(const key of ['[',']'])await page.keyboard.press(key)
  assert(await val("!dialog&&!extraOrders&&activeKind===-1&&picked.size===1"))
  await val('selectUnits(g.soldiers)')
  await tap('extras')
  for(const [width,height] of [[568,320],[640,360],[844,390],[915,412]]){
   await page.setViewportSize({width,height})
   await val('layout();document.fonts.ready')
   await tap('patrol')
   await tap('face')
   assert(await val(`deployLine&&!patrol&&!advance&&$('toast').textContent.length>0&&
    $('toast').getBoundingClientRect().bottom<=$('extraOrders').getBoundingClientRect().top`))
   await tap('face')
   assert(await val("!deployLine&&!$('toast').textContent"))
   await tap('face');await tap('hold')
   assert(await val('!deployLine&&!linePreview'))
   await tap('face');await tap('stop')
   assert(await val('!deployLine&&!patrol&&!advance'))
  }
  assert(await val(`g.truce=g.t+50;tickBadges(6);hud()
   controls('patrol');orderAt({x:g.foe.x,y:g.foe.y})
   !patrol&&$('squad').querySelector('[data-a=patrol]').ariaPressed==='false'&&
   $('raid').classList.contains('treaty')&&$('raid').ariaLabel.includes(':')`))
  if(ar)assert(await val("tr('Raiders defeated · 10')==='الغزاة المهزومون · 10'&&counted(3,'raider')==='3 مغيرين'"))
  await val("show('menu');saveSlot(0);show('saves')")
  assert(await val("!/[٠-٩]/.test($('panel').innerText)&&!$('panel').querySelector('[data-a=\"delete:10\"]')"))
  await tap('delete:0');await tap('back')
  assert(await val("dialog==='saves'&&!!manualCopy(0)&&!deletion"))
  await tap('delete:0');await tap('confirmdelete:0')
  assert(await val("dialog==='saves'&&!manualCopy(0)&&!deletion&&!!readPref(profileKey()+'current')"))
 }
 console.log('Round three: bilingual orders, notices, folded treaty indicator and manual deletion passed')
}
