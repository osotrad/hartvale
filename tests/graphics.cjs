// Run against the standalone HTML, with live touches, a disposable save and real pixels.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:844,height:390},hasTouch:true,isMobile:true,locale:'en-US',deviceScaleFactor:3,reducedMotion:'reduce'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  const ready=()=>page.waitForFunction(()=>$('loading').hidden)
  const tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
  const val=s=>page.evaluate(s)
  await page.goto('https://hartvale.test/index.html')
  await ready()
  assert(await val('graphicsTier()===1&&graphics.reduced'))
  await tap('volume');await tap('graphics')
  const group=async()=>val(`[...document.querySelectorAll('#panel button.action')].every(b=>b.offsetHeight>=44&&b.offsetWidth>=44&&b.scrollWidth<=b.clientWidth+1)&&$('panel').scrollWidth<=$('panel').clientWidth+1`)
  for(const [width,height] of [[568,320],[390,844],[844,390]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(w=>W===w[0]&&H===w[1],[width,height])
   assert(await group(),'English targets '+width)
  }
  for(const [i,d] of [1,1.5,2.5].entries()){
   await tap('quality:'+i)
   assert(await val(`graphicsTier()===${i}&&D===${d}&&canvas.width===Math.floor(W*D)&&graphics.reduced`))
  }
  await tap('visual:4')
  await page.keyboard.press('Escape')
  assert.equal(await val('dialog'),'volume')
  await tap('back');await tap('close')
  await val(`selectUnits(g.soldiers);g.order(chosen(),{x:1290,y:center});g.order(chosen(),{x:1520,y:center},'move',0,true);announce();show('menu')`)
  const saved=await val('JSON.stringify([g,[...picked],cam])')
  await tap('volume');await tap('language');await tap('graphics')
  assert(await val("arabic&&$('panel').textContent.includes('الرسومات')"))
  for(const [width,height] of [[390,844],[568,320],[844,390]]){
   await page.setViewportSize({width,height})
   await page.waitForFunction(w=>W===w[0]&&H===w[1],[width,height])
   assert(await group(),'Arabic targets '+width)
  }
  for(let i=0;i<5;i++)await tap('visual:'+i)
  await tap('resolution:1')
  assert(await val('graphicsTier()===-1&&D===1.5&&graphics.reduced&&!graphics.weather&&!graphics.lighting&&!graphics.particles&&!graphics.shadows'))
  assert.equal(await val('JSON.stringify([g,[...picked],cam])'),saved)
  await tap('back');await tap('back')
  assert.equal(await val('dialog'),'menu')
  await page.reload();await ready()
  assert(await val("arabic&&graphics.reduced&&graphicsTier()===-1&&D===1.5&&!graphics.shadows"))
  await val("localStorage.setItem('hart.graphics','{')")
  await page.reload();await ready()
  assert(await val('graphicsTier()===1&&graphics.reduced'))
  console.log('DPR caps, motion preference, touch, RTL, Back, queued orders, custom settings and recovery passed')
  await page.evaluate(()=>{
   const check=(ok,title)=>{if(!ok)throw Error(title)}
   changeRealm(setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:true}))
   g.started=true;show('menu')
   g.u=[]
   const a=g.unit(0,1100,center,false),b=g.unit(4,1120,center,true)
   b.hp=1;reveal(g)
   Object.assign(graphics,graphicsPresets[2],{reduced:false})
   cam.x=1100;cam.z=1.5;constrain()
   fieldTick()
   check(b.hp<=0&&g.fx.some(f=>falls.has(f)),'missing visible fall')
   const hidden=g.unit(7,1090,center,true)
   hidden.exposed=false
   const before=JSON.stringify(g)
   render()
   check(JSON.stringify(g)===before,'drawing changed a snapshot')
   const pixels=()=>canvas.toDataURL()
   const image=pixels()
   hidden.x+=66;render()
   check(image===pixels(),'hidden unit affected field')
   graphics.shadows=false;render()
   check(image!==pixels(),'missing shadow switch')
   g.config.fog=false
   g.issue(a,{x:1380,y:center,cmd:'move'})
   for(let i=0;i<10;i++)fieldTick()
   acc=.025
   const pose=unitPose(a)
   check(a.walk&&pose.x!==a.x&&Math.abs(pose.x-(poses.get(a).x+a.x)/2)<1e-6,'missing half-step interpolation')
   for(let k=0;k<23;k++){
    const unit=g.unit(k,1100+k*4,center,k%4)
    unit.walk=true
    const frames=new Set()
    for(let i=0;i<12;i++){
     unit.stride=i*(mounted(k)?49:28)/12+.01
     frames.add(unitPose(unit).art)
     person(unit)
    }
    if(!siegeRoles.has(k))check(frames.size===(k<2?4:12),'stride '+k)
    unit.walk=false;unit.swing=.2
    check(unitPose(unit).shift!==0,'strike '+k)
    unit.swing=0;unit.wait=.4
    if(types[k][1]>=75)check(unitPose(unit).tilt>0,'reload '+k)
   }
   for(const id of [9,10,7,6]){
    changeRealm(setupBattle({mode:0,map:id,difficulty:2,lord:0,fog:false}))
    g.started=true;g.t=90
    g.b[0].hp=15
    g.effect('rock',g.b[0],.6,g.u[0]);g.effect('arrow',g.u[0],.3,g.b[0])
    render()
    const first=pixels()
    graphics.weather=false;render()
    check((first!==pixels())===(id===9||id===10),'weather '+id)
    graphics.weather=true
   }
  })
  assert.deepEqual(errors,[])
  console.log('All 23 poses, interpolation, fall, fog, shadows, night, rain, snow and dry regions passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
