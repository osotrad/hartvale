// Use stable budgets for submissions and allocation, never an FPS cutoff on CI.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:915,height:412},isMobile:true,hasTouch:true,deviceScaleFactor:3,locale:'ar-EG'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  await page.addInitScript(()=>localStorage.setItem('hart.graphics',JSON.stringify({
   resolution:0,shadows:false,lighting:false,particles:false,weather:false,reduced:false
  })))
  await page.goto('https://hartvale.test/index.html')
  await page.waitForFunction(()=>$('loading').hidden)
  console.log(await page.evaluate(()=>{
   function check(ok,msg){if(!ok)throw Error(msg)}
   check(graphicsTier()===0&&D===1&&arabic,'wrong resolution')
   const banks=Object.values(sheets).filter(Array.isArray)
   const cells=banks.flatMap(bank=>Object.values(Object.getOwnPropertyDescriptors(bank)))
    .filter(d=>d.value instanceof HTMLCanvasElement)
   check(cells.length>0&&cells.length<64,'eager sprite canvases '+cells.length)
   const img=sheets.army[12]
   check(img===sheets.army[12]&&img.width>0,'failed cell reuse')
   const old=overview
   changeRealm(setupBattle({mode:0,map:4,difficulty:2,lord:0,rivals:3,fog:true}))
   g.started=true;show('menu')
   check(overview!==old&&!old.width,'old surface retained')
   const before=JSON.stringify(g),level=overview
   let calls=0,background=null
   const draw=c.drawImage.bind(c)
   c.drawImage=(...args)=>{
    if(!calls)background=args
    calls++;draw(...args)
   }
   let max=0
   for(const z of [.15,.4,1,2.7])for(const fraction of [0,.5,1]){
    Object.assign(cam,{x:MW*fraction,y:MH*fraction,z});constrain()
    calls=0;render()
    const [image,x,y,w,h]=background
    check(overview===level&&image===(z<2?level:surface),'wrong zoom level')
    check(x>=-.01&&y>=-.01&&x+w<=image.width+.01&&y+h<=image.height+.01,'unclipped field')
    if(z<2){
     max=Math.max(max,calls)
     check(calls<180,'scenery resubmitted '+calls)
    }
   }
   c.drawImage=draw
   check(before===JSON.stringify(g),'render changed game')
   const observer=new MutationObserver(()=>{})
   hud()
   observer.observe($('hud'),{childList:true,subtree:true,attributes:true})
   for(let i=0;i<10;i++)hud()
   const records=observer.takeRecords()
   observer.disconnect()
   check(!records.length,'redundant HUD writes '+records.map(r=>r.target.id+':'+r.attributeName))
   g.stock[0]+=15;hud()
   check($('stock').firstElementChild.textContent.includes(g.stock[0]),'stale gold')
   check(villageArt.frame('axe','lift',0)===villageArt.frame('axe','lower',1),'duplicate reversed frame')
   fieldTiming.reset()
   for(let ms=10;ms<=2010;ms+=20)fieldTiming.record(ms)
   show('menu');fieldTiming.record(60000);fieldTiming.record(60020)
   show('volume');show('graphics')
   check($('frameReport').textContent.includes('50')&&$('frameReport').textContent.includes('20')&&!$('frameReport').textContent.includes('60000'),'menu time leaked')
   action('language')
   check($('frameReport').textContent.includes('50 FPS'),'English sample')
   adjustGraphics('quality',1)
   check(!$('frameReport')&&D===1.5,'stale sample or detail level')
   check(villageArt.frame('axe','lift',0).width===128,'low detail leaked')
   return {startupCells:cells.length,overviewMaxCalls:max,unchangedHudMutations:records.length}
  }))
  await page.screenshot({path:'work/frame-report.png'})
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
