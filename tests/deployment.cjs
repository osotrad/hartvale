const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:915,height:412},hasTouch:true,isMobile:true,locale:'en-GB'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e)})
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BUNDLE?'dist/Hartvale.html':(process.env.APK?'work/apk/assets/':'game/')+new URL(r.request().url()).pathname.slice(1)}))
  const val=x=>page.evaluate(x),tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
  const shot=async n=>{await val('document.fonts.ready');await page.screenshot({path:'work/'+n+'.png'})}
  const ready=()=>page.waitForFunction(()=>document.getElementById('loading').hidden)
  await page.goto('https://hartvale.test/index.html');await ready()
  await tap('new');await tap('setup:0');await tap('rivals');await tap('rivals')
  await shot('frontier')
  await tap('maps');await shot('regions');await tap('region:7');await shot('coastal')
  await tap('launch')
  assert(await val('MW===5320 && cam.y===1520 && g.config.rivals===3'))
  await val('centerOn({x:2500,y:620})');await shot('beach')
  await tap('menu');await tap('language');await tap('saves');await tap('writeslot:0');await tap('close');assert.equal(await val('dialog'),'menu')
  await tap('new');await tap('setup:1');await tap('maps');await tap('region:6')
  await shot('twins-ar')
  assert(await val('field.layout===2 && MW===5320 && arabic'))
  await tap('fog');await tap('launch')
  assert(await val('field.layout===3 && g.config.fog && MH===3360'))
  await tap('menu');await page.reload();await ready();await tap('close')
  assert(await val('field.layout===3 && g.config.rivals===3 && arabic'))
  // Pause so no frame can refresh visibility between saving stale flags
  // and testing decodeState. Surveying the keep only permits map travel.
  assert(await val(`(()=>{
   show('menu')
   const copy=JSON.parse(JSON.stringify(g))
   const u=copy.u.find(o=>!o.red),v=copy.u.find(o=>o.red)
   v.raid=true;v.exposed=true;v.discovered=true
   u.focus=u.aim=v.id;u.cmd='attack';u.path=[{x:v.x,y:v.y}]
   copy.fx=[{type:'dust',x:v.x,y:v.y}]
   const state=decodeState(copy)
   const guard=state.soldiers[0]
   const ok=!v.exposed&&v.discovered&&!state.spottedRaid&&!state.fx.length&&
    !guard.focus&&!guard.aim&&!guard.path.length&&guard.cmd==='advance'
   closePanel()
   return ok
  })()`))
  assert(await val(`(()=>{
   const option=(panel,key)=>{show(panel);return !!document.querySelector('#panel [data-a="'+key+'"]')}
   if(option('world','rival')||option('orders','assault'))return false
   const scout=g.soldiers[0],old={x:scout.x,y:scout.y}
   scout.x=g.foe.x-150;scout.y=g.foe.y;reveal(g)
   if(!option('orders','assault')||!option('world','rival'))return false
   Object.assign(scout,old);reveal(g)
   if(option('orders','assault')||!option('world','rival'))return false
   action('assault')
   if(chosen().length)return false
   closePanel()
   return true
  })()`))
  await page.tap('#map b');await shot('island-ar')
  await page.locator('#overview').tap({position:{x:100,y:100}})
  assert(await val('cam.x<MW/2 && cam.y<MH/2'))
  await val('for(let k=0;k<9;k++)g.unit(k%2,990+Math.floor(k/3)*35,center+(k%3)*36);selectUnits(g.soldiers)')
  await page.tap('#map b');await tap('maporder:advance')
  const rect=await page.locator('#overview').boundingBox()
  await page.locator('#overview').tap({position:{x:rect.width*.81,y:rect.height*.5}})
  assert(await val('!dialog&&chosen().length===12&&chosen().every(u=>u.cmd==="advance"&&u.via?.length===4)'))
  await page.tap('#map b');await shot('route-ar')
  await tap('close')
  await tap('extras');await tap('shift');await tap('extras');await page.tap('#map b');await tap('maporder:move')
  await page.locator('#overview').tap({position:{x:rect.width*.19,y:rect.height*.5}})
  assert(await val('chosen().every(u=>u.jobs.length===1&&u.jobs[0].via?.length===4)'))
  await tap('menu');await tap('saves');await tap('loadslot:0')
  assert(await val('field.layout===2 && g.config.map===7 && g.foe.x===4560 && g.estates.length===3'))
  await val('startConfig({mode:4,map:0,difficulty:2,lord:0})')
  assert(await val('g.soldiers.length===11&&g.soldiers.every(u=>Math.abs(u.x-cam.x)*Z<W/2-20&&Math.abs(u.y-cam.y)*Z<H/2-20)'))
  await shot('siege-train-ar')
  // Mission 5 on the Arabic touch map. A second ground order must
  // survive a manual save with its route and mixed company intact.
  await val(`startConfig({mode:1,mission:5,map:missions[5][4],difficulty:3,lord:5})
   g.unit(2,960,1250);selectUnits(g.soldiers)`)
  await tap('extras');await tap('form');await tap('extras')
  const mark=async target=>{
   await page.tap('#map b');await tap('maporder:advance')
   const box=await page.locator('#overview').boundingBox()
   const [x,y]=await val('['+target+'.x/MW,'+target+'.y/MH]')
   await page.locator('#overview').tap({position:{x:x*box.width,y:y*box.height}})
  }
  await mark('g.estates[2]')
  await tap('extras');await tap('shift');await tap('extras')
  await mark('g.foe')
  await tap('menu')
  const route='g.soldiers.map(u=>[u.id,u.kind,u.cmd,u.home,u.via,u.jobs])'
  // JSON saves omit optional keys such as via on a same-bank leg.
  const before=JSON.parse(JSON.stringify(await val(route)))
  assert(await val(`arabic&&formation===1&&chosen().some(u=>u.kind===2)&&chosen().length>=4&&
   chosen().every(u=>u.cmd==='advance'&&dist(u.home,g.estates[2])<160&&
    u.jobs.length===1&&u.jobs[0].cmd==='advance'&&!u.jobs[0].focus&&dist(u.jobs[0],g.foe)<240)`))
  await tap('saves');await tap('writeslot:2');await tap('loadslot:2')
  assert.deepEqual(await val(route),before)
  await val('startConfig({mode:1,mission:24,map:15,difficulty:2,lord:0});cam.z=.30;centerOn(g.foe);render()')
  assert(await val('g.foe.lv===3&&g.count(16,true)===13'))
  await shot('siege-palace-ar')
  await tap('menu');await tap('saves');await tap('writeslot:4')
  await tap('loadslot:4')
  assert(await val('field.fortified===siegeLayout&&g.foe.lv===3&&g.count(16,true)===13'))
  assert.deepEqual(errors,[])
  console.log('Bilingual surveys, independent previews, camera travel, four households, cold reload and cross-map manual load passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
