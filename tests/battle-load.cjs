// Local E2 comparison. Build 15 and the current bundle are run separately.
// Use an isolated touch profile. Hosted FPS varies, so assert gameplay only.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']})
 try{
  const page=await browser.newPage({viewport:{width:904,height:406},isMobile:true,hasTouch:true,deviceScaleFactor:2.625,locale:'ar-EG'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BASE?'work/v015/dist/Hartvale.html':'dist/Hartvale.html'}))
  await page.goto('https://hartvale.test/')
  await page.waitForFunction(()=>$('loading').hidden)
  const cdp=await page.context().newCDPSession(page)
  await cdp.send('Emulation.setCPUThrottlingRate',{rate:Number(process.env.CPU||4)})
  await page.addScriptTag({path:'tests/scenes/army.js'})
  for(const scene of ['march','fog','sweep','place','battle']){
   const result=await page.evaluate(({scene,seconds})=>armySample(scene,seconds),
    {scene,seconds:Number(process.env.SECONDS_PER_VIEW||6)})
   console.log(scene,JSON.stringify(result))
   assert(result.simulated>0&&result.images>0)
   if(scene==='battle')assert(result.hits>0)
   else assert.equal(result.hits,0)
   if(scene==='battle'){
    await page.evaluate(()=>watchArmyTap())
    await page.tap('#stock')
    await page.waitForFunction(()=>dialog==='store'&&window.armyTap>=0)
    console.log('Tap to store panel (ms)',await page.evaluate(()=>window.armyTap))
   }
  }
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
