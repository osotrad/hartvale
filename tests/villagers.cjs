// Pack first. Check actual rendered pixels and touch targets on a disposable profile.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},isMobile:true,hasTouch:true,locale:'en-US'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  await page.goto('https://hartvale.test/index.html')
  await page.waitForFunction(()=>$('loading').hidden)
  await page.evaluate(()=>{closePanel();g.started=false;hud()})
  for(const rtl of [false,true]){
   if(rtl)await page.evaluate(()=>action('language'))
   for(const [width,height] of [[844,390],[568,320],[390,844],[320,568],[640,360],[768,1024],[1280,720]]){
    await page.setViewportSize({width,height})
    await page.waitForFunction(w=>W===w,width)
    const check=await page.evaluate(async()=>{
     await document.fonts.ready
     const bar=$('stock'),rect=id=>$(id).getBoundingClientRect()
     const a=rect('stock'),side=rect('brand'),end=rect('controls')
     const inside=()=>{const r=rect('stock');return r.x>=0&&r.right<=W&&
      (r.top>side.bottom||r.left>side.right&&r.right<end.left)&&
      [...bar.children].every(el=>el.scrollWidth<=el.clientWidth+1)}
     const valid=inside()&&a.width<W*(W>H?.51:.81)&&a.height<side.height*.81&&
      bar.childElementCount===6&&bar.ariaLabel.includes(tr(resources[6]))&&
      [-16,0,16].every(dy=>bar.contains(document.elementFromPoint(a.x+a.width/2,a.y+a.height/2+dy)))
     const old=g.stock
     g.stock=old.map((v,i)=>i===6?110:99999);hud()
     const long=inside();g.stock=old;hud()
     return {rtl:arabic,valid,long}
    })
    assert.deepEqual(check,{rtl,valid:true,long:true},'stores '+[rtl,width,JSON.stringify(check)])
   }
   await page.tap('#stock')
   assert.equal(await page.evaluate(()=>dialog),'store')
   await page.evaluate(()=>closePanel())
  }
  console.log('Compact stores, touch and long values passed in both languages at seven sizes')
  await page.evaluate(()=>{
   const check=(ok,message)=>{if(!ok)throw Error(message)}
   changeRealm(setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:true}))
   g.started=true;show('menu')
   Object.assign(graphics,graphicsPresets[2],{reduced:false})
   const mill=g.b.find(b=>b.k===2&&!b.red)
   cam.x=mill.x;cam.y=mill.y;cam.z=2;constrain()
   const frames=(job,action)=>Array.from({length:16},(_,i)=>villageArt.frame(job,action,i/16).toDataURL())
   for(let job of ['axe','pick','hammer','wheat','fruit','bread','sack','logs','crate','build']){
    check(new Set(frames(job,'work')).size>=8,'missing work '+job)
    check(new Set(frames(job,'walk')).size===16,'missing walk '+job)
   }
   check(villageArt.frame('fruit','walk',0)!==villageArt.frame('crate','walk',0),'outfit mismatch')
   const loads=['axe','pick','hammer','wheat','fruit','bread','crate'].map(job=>villageArt.frame(job,'carry',.25).toDataURL())
   check(new Set(loads).size===loads.length,'missing cargo')
   const states=new Set()
   for(let i=0;i<160;i++){
    const p=yardPose(mill,0,i/20)
    check(Math.abs(p.x-mill.x)<=26,'outside yard')
    states.add(p.action)
   }
   for(const name of ['work','stoop','lift','carry','lower','rise','walk'])check(states.has(name),name)
   const workers=b=>{const list=[];addVillagers(list,b);return list.length}
   check(workers(mill)===2&&workers({...mill,active:false})===0&&workers({...mill,active:false,left:1})===1,'staffing')
   check(!workers({...mill,red:true,exposed:false}),'fog')
   graphics.reduced=true
   check(JSON.stringify(yardPose(mill,0,0))===JSON.stringify(yardPose(mill,0,3)),'reduced motion')
   graphics.reduced=false
   ship(g,mill,1,6)
   const cart=g.carts[0]
   const before=JSON.stringify(g)
   snapshotFreight();render()
   check(before===JSON.stringify(g),'renderer mutated save')
   for(let i=0;i<2;i++)fieldTick()
   acc=.025
   const pose=freightPose(cart),old=axles.get(cart)
   check(pose.moving&&Math.abs(pose.x-(old.x+cart.x)/2)<1e-6&&Math.abs(pose.y-(old.y+cart.y)/2)<1e-6,'axle interpolation')
   check(pose.distance>0,'stationary wheels')
   cart.stuck=true
   check(!freightPose(cart).moving,'blocked cart')
   cart.red=true;cart.exposed=false;snapshotFreight()
   check(!axles.has(cart),'hidden track')
   render();const hidden=canvas.toDataURL()
   cart.x+=64;render();check(hidden===canvas.toDataURL(),'hidden freight')
   check(new Set([1,2,3,4].map(k=>cartBody(k).toDataURL())).size===4,'handcart goods')
  })
  assert.deepEqual(errors,[])
  console.log('Work, walk, lifting, unloading, staffing, motion reduction, visible cart tracking and fog passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
