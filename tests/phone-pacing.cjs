// Reproduce the reported 1356×609 field and replay a slow timeline.
// Assertions concern game behavior and drawing inputs, never host FPS.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:904,height:406},deviceScaleFactor:2.625,isMobile:true,hasTouch:true,locale:'ar'})
  const errors=[]
  page.on('pageerror',err=>errors.push(err.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  await page.goto('https://hartvale.test/index.html')
  await page.waitForFunction(()=>$('loading').hidden)
  console.log(await page.evaluate(()=>{
   function check(ok,msg){if(!ok)throw Error(msg)}
   const r=setupBattle({mode:0,map:4,difficulty:2,lord:0,rivals:3,fog:true})
   r.started=true;changeRealm(r);show('menu')
   check(!!graphics.adaptive&&arabic&&graphicsTier()===1&&canvas.width===1356&&canvas.height===609,'wrong defaults')
   const state=JSON.stringify(g),land=surface,centerPoint=JSON.stringify(point(257,219))
   const prefs=localStorage.getItem('hart.graphics')
   let ms=10
   function advance(count,dt){for(let i=0;i<count;i++)fieldTiming.record(ms+=dt)}
   fieldTiming.record(ms)
   advance(1,483);advance(60,17)
   check(D===1.5,'isolated hitch downscaled field')
   fieldTiming.reset();fieldTiming.record(ms)
   for(let i=0;i<5;i++)for(const dt of [483,183,167,167])advance(1,dt)
   check(D===.55&&useOverview()&&surface===land,'sustained slow frames did not scale')
   render()
   check(JSON.stringify(point(257,219))===centerPoint&&JSON.stringify(g)===state,'camera or gameplay changed')
   check(localStorage.getItem('hart.graphics')===prefs,'stored temporary quality')
   show('volume');show('graphics')
   check($('frameReport').innerText.includes('4 إطار')&&$('frameReport').innerText.includes('483')&&
    $('frameReport').innerText.includes('أوامر الرسم'),'missing field sample')
   const low=[canvas.width,canvas.height]
   advance(1,60000);advance(180,17)
   check(!fieldTiming.summary().includes('60000')&&D===.55,'pause or early recovery')
   advance(1700,17)
   check(D===1.5&&graphicsTier()===1,'resolution did not recover')
   adjustGraphics('visual',5)
   advance(25,250)
   check(!graphics.adaptive&&D===1.5,'manual resolution changed')
   adjustGraphics('quality',0);adjustGraphics('visual',5)
   advance(25,250)
   check(graphics.adaptive&&D<1&&graphicsTier()===0,'Performance failed to scale')
   adjustGraphics('visual',5)
   check(D===1&&!adaptiveField.level,'manual performance scale')
   // Exercise every action and its reverse, including rotated grips and cargo.
   const seen=new Set(),sheet=sheets.workers
   const scratch=document.createElement('canvas')
   scratch.width=sheet.width;scratch.height=sheet.height
   const ctx=scratch.getContext('2d')
   ctx.drawImage(sheet,0,0)
   const alpha=ctx.getImageData(0,0,sheet.width,sheet.height).data
   const jobs=new Set(Array.from({length:48},(_,k)=>yardJob(k)))
   for(const job of [...jobs,'build']){
    const actions=job==='build'?['work']:['work','walk','carry','lower','lift','stoop','rise']
    if(['crate','axe','fruit'].includes(job))actions.push('push','brace')
    for(const action of actions)for(let j=0;j<=96;j++){
     const id=villageArt.key(job,action,j/96)
     if(seen.has(id))continue
     const [x,y,w,h,l,t]=workerFrames[id]
     check(x>=2&&y>=2&&w>0&&h>0&&x+w<=sheet.width-2&&y+h<=sheet.height-2&&l+w<=128&&t+h<=128,'clip '+id)
     let coverage=0
     for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++){
      if(alpha[(row*sheet.width+col)*4+3]>32)coverage++
     }
     check(coverage>200,'empty frame '+id)
     seen.add(id)
    }
   }
   check(seen.size===Object.keys(workerFrames).length,'unused worker clip')
   return {low,poses:seen.size}
  }))
  await page.reload();await page.waitForFunction(()=>$('loading').hidden)
  assert(await page.evaluate(()=>!graphics.adaptive&&graphicsTier()===0&&D===1))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
