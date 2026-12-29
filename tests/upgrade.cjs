// Serve both packaged versions at one local origin so the browser really updates its offline cache.
// Prepare the prior release as described in README.md. No live player data is used.
const {chromium}=require('playwright')
const {createServer}=require('node:http')
const {readFileSync,existsSync}=require('node:fs')
const {extname}=require('node:path')
const assert=require('node:assert/strict')
const court=process.env.UPGRADE_042==='1'
const recent=process.env.UPGRADE_044==='1'
const visual=process.env.UPGRADE_011==='1'
const village=process.env.UPGRADE_012==='1'
const pacing=process.env.UPGRADE_013==='1'
const journeys=process.env.UPGRADE_014==='1'
const battles=process.env.UPGRADE_015==='1'
const fieldUpdate=process.env.UPGRADE_016==='1'
let directory=fieldUpdate?'work/v016/dist/site':battles?'work/v015/dist/site':journeys?'work/v014/dist/site':pacing?'work/v013/dist/site':village?'work/v012/dist/site':visual?'work/v011/dist/site':recent?'work/v044/dist/site':court?'work/v042/dist/site':'work/prior/dist/site'
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.ttf':'font/ttf','.webp':'image/webp','.png':'image/png','.ogg':'audio/ogg','.mp3':'audio/mpeg'}
const server=createServer((req,res)=>{
 const file=req.url==='/'?'/index.html':req.url
 if(!/^\/[a-z0-9_./-]+$/i.test(file)||file.includes('..')||!mime[extname(file)]||!existsSync(directory+file)){
  res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store'})
 res.end(readFileSync(directory+file))
})
;(async()=>{
 assert(existsSync(directory+'/sw.js'),'Build the previous version first')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage({viewport:{width:915,height:440},isMobile:true,hasTouch:true,locale:'ar-EG'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(16000)
  const tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
  const ready=()=>page.waitForFunction(()=>document.getElementById('loading').hidden&&navigator.serviceWorker.controller!==null)
  await page.goto('http://127.0.0.1:'+server.address().port+'/')
  await ready()
  let snapshot
  if(court){
   snapshot=await page.evaluate(()=>{
    if(!arabic||typeof g.signTruce==='function')throw Error('Expected 0.4.2')
    startConfig({mode:4,map:0,difficulty:2,lord:0})
    saveSlot(2)
    localStorage.setItem('test.legacyTerrain',JSON.stringify(field.woods))
    startConfig({mode:1,mission:24,map:15,difficulty:2,lord:0})
    saveSlot(3)
    localStorage.setItem('test.legacyStory',JSON.stringify(field.woods))
    startConfig({mission:8,map:7,mode:1,difficulty:2,lord:7})
    g.add(7,590,1250)
    g.wagon.x=1250;g.wagon.hp=128
    saveSlot(1)
    startConfig({map:0,rivals:3,mode:0,difficulty:2,lord:1})
    g.truce=60;g.side(3).next=2
    const u=g.soldiers[0],hall=g.seat(2)
    u.x=hall.x-120;u.y=hall.y
    g.issue(u,{x:u.x,y:u.y,cmd:'hold'})
    saveSlot(0);save();show('menu')
    return localStorage.getItem(profileKey()+'slot0')
   })
  }else{
   if(fieldUpdate)assert(await page.evaluate("arabic&&typeof fieldRunning==='undefined'&&typeof troopFrames!=='undefined'"))
   else if(battles)assert(await page.evaluate("arabic&&typeof troopFrames==='undefined'&&typeof deliveryPose==='function'"))
   else if(journeys)assert(await page.evaluate("arabic&&typeof deliveryPose==='undefined'&&graphics.adaptive"))
   else if(pacing)assert(await page.evaluate("arabic&&typeof adaptiveField==='undefined'&&storePref('hart.graphics',JSON.stringify({...graphicsPresets[1],reduced:false}))"))
   else if(village)assert(await page.evaluate("arabic&&typeof fieldTiming==='undefined'&&storePref('hart.graphics',JSON.stringify({...graphicsPresets[0],reduced:false}))"))
   else if(visual)assert(await page.evaluate("arabic&&typeof addVillagers==='undefined'&&storePref('hart.graphics',JSON.stringify({...graphicsPresets[2],reduced:true}))"))
   else assert(await page.evaluate(recent?'arabic && typeof graphics==="undefined"':'arabic && typeof filterCompany==="undefined"'))
   await tap('story');await tap('mission:1');await tap('deploy')
   await page.keyboard.press('Control+a')
   await page.tap('[data-team="1"]')
   await tap('menu');await tap('saves');await tap('writeslot:0')
   snapshot=await page.evaluate('localStorage.getItem(profileKey()+"slot0")')
   assert.equal(await page.evaluate(s=>JSON.parse(typeof unpackSave==="function"?unpackSave(s):s).groups[1].length,snapshot),3)
  }
  directory='dist/site'
  await page.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}))
   await reg.update()
   await Promise.race([changed,new Promise((_,reject)=>setTimeout(()=>reject(Error('No worker upgrade')),15000))])
  })
  await page.context().setOffline(true)
  await page.reload();await ready()
  if(court){
   assert(await page.evaluate(`dialog==='menu'&&arabic&&g.truce>g.t&&g.side(3).next>=65&&dist(g.soldiers[0],g.seat(2))>=670`))
   assert.equal(await page.evaluate('localStorage.getItem(profileKey()+"slot0")'),snapshot)
   await tap('saves');await tap('loadslot:1')
   assert(await page.evaluate('g.wagon.x===1250&&g.wagon.hp===128&&!g.wagon.done'))
   await page.waitForFunction(()=>g.wagon.route?.length>0)
   await tap('quests');await tap('convoy')
   await page.waitForFunction(()=>g.wagon.x>1250&&g.wagon.y<1280)
   assert.deepEqual(errors,[])
   for(const [slot,key,walls] of [[2,'test.legacyTerrain',2],[3,'test.legacyStory',1]]){
    await tap('menu');await tap('saves');await tap('loadslot:'+slot)
    assert(await page.evaluate(([key,walls])=>JSON.stringify(field.woods)===localStorage.getItem(key)&&
     g.b.filter(b=>b.k===16).length===walls&&g.foe.lv===1,[key,walls]))
   }
   assert.deepEqual(errors,[])
   console.log('Offline 0.4.2 upgrade preserved Arabic, truce, escort, Siege Master terrain and original finale walls')
   return
  }
  assert(await page.evaluate('dialog==="menu"&&arabic&&g.config.mission===1&&g.groups[1].length===3'))
  assert.equal(await page.evaluate('localStorage.getItem(profileKey()+"slot0")'),snapshot)
  await tap('saves');await tap('loadslot:0')
  await page.tap('[data-team="1"]')
  await tap('extras');await tap('filter:1');await tap('hold');await tap('filter:-1')
  assert(await page.evaluate('arabic && picked.size===3 && chosen().every(u=>(u.cmd==="hold")===(u.kind===1))'))
  assert.deepEqual(errors,[])
  if(recent)assert(await page.evaluate('graphicsTier()===1'))
  if(visual)assert(await page.evaluate('typeof addVillagers==="function"&&graphicsTier()===2&&graphics.reduced'))
  if(village)assert(await page.evaluate('typeof fieldTiming==="object"&&graphicsTier()===0&&!graphics.reduced'))
  if(fieldUpdate)assert(await page.evaluate("typeof marketPanel==='function'&&typeof storageDoor==='function'&&typeof fieldRunning==='function'"))
  if(battles)assert(await page.evaluate("sheets.troops.complete&&troopFrames.length===92&&graphics.adaptive"))
  if(journeys)assert(await page.evaluate("typeof deliveryPose==='function'&&graphics.adaptive"))
  if(pacing)assert(await page.evaluate('graphicsTier()===1&&graphics.adaptive&&!graphics.reduced&&typeof workerFrames==="object"'))
  console.log('Offline '+(fieldUpdate?'battle 16':battles?'visual 15':journeys?'visual 14':pacing?'visual 13':village?'visual 12':visual?'visual 11':recent?'v0.4.4':'v0.3.0')+' upgrade preserved Arabic, current campaign, manual slot and squad. Independent orders passed.')
 }finally{
  server.close();await browser.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
