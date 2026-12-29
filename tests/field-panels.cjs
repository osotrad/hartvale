// Real touch transactions plus continuous field time on the offline bundle.
const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:904,height:406},hasTouch:true,isMobile:true,locale:'ar-EG'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  await p.goto('https://hartvale.test/')
  await p.waitForFunction(()=>$('loading').hidden)
  const tap=a=>p.locator('button[data-a="'+a+'"]:visible').last().tap({timeout:5000})
  const val=expr=>p.evaluate(expr)
  const shot=async name=>p.screenshot({path:'work/field-'+name+'.png'})
  await val(`startConfig({mode:3,map:0,lord:0,difficulty:2})
   g.add(7,1070,center+130);g.staff();g.stock[2]=133;g.stock[0]=221;speed=.5`)
  await tap('trade');await tap('quantity:100')
  await shot('trade-ar')
  assert(await val("arabic&&marketQuantity===100&&!/[a-z]{2,}/i.test($('panel').innerText)"))
  await tap('sell:2')
  assert.equal(await val('g.stock[2]'),33)
  await tap('quantity:0')
  assert.equal(await val(`$('panel').querySelector('[data-a="sell:2"]').dataset.amount`),'30')
  await tap('sell:2')
  assert.equal(await val('g.stock[2]'),3)
  await tap('quantity:50');await tap('quantity:more');await tap('buy:2')
  assert.equal(await val('g.stock[2]'),63)
  await tap('quantity:less')
  assert.equal(await val('marketQuantity'),50)
  for(const width of [320,390,640,904]){
   await p.setViewportSize({width,height:width<400?780:360})
   assert(await val(`$('panel').scrollWidth<=$('panel').clientWidth+1&&
    [...document.querySelectorAll('.lots button,.marketRow button')].every(b=>b.offsetWidth>=44&&b.offsetHeight>=44)`),'fit '+width)
  }
  await val("action('language')")
  await shot('trade-en')
  assert(await val("!arabic&&$('panel').innerText.includes('Sell 50')"))
  // All gameplay panels advance, including the guide when reached from Orders.
  for(const view of ['trade','store','supplies','council','world','estates','raid','army','build','quests','building','remove','orders','help']){
   const t=await p.evaluate(view=>{
    if(view==='building')selection=g.b.find(b=>b.k===7)
    show(view);return g.t
   },view)
   await p.waitForFunction(t=>g.t>=t+.10,t,{timeout:3500})
   assert.equal(await val('dialog'),view)
  }
  await val("show('menu')")
  const stop=await val('g.t')
  await tap('help');await p.waitForTimeout(460)
  assert.equal(await val('g.t'),stop)
  await val("closePanel();show('store');g.t=5.95;speed=1")
  await p.waitForFunction(()=>g.t>6.6)
  assert(await val('dialog==="store"&&g.delta&&g.carts.length>0'))
  await val("selection=g.b.find(b=>b.k===7);show('remove');g.b.splice(g.b.indexOf(selection),1);action('demolish')")
  assert(await val("!dialog&&g.b.length===3&&!!g.keep"))
  await val("show('trade');g.pending=true")
  await p.waitForFunction(()=>dialog==='boon')
  await val("action('boon:0');show('store');g.end='Fallen'")
  await p.waitForFunction(()=>dialog==='end')
  assert.deepEqual(errors,[])
  console.log('Bulk touch, live panels, pause, interrupted orders and end states passed')
  // The starting mill is present in all 24 missions, 16 regions and 4 Classic games.
  console.log(await val(`(()=>{
   const check=(ok,what)=>{if(!ok)throw Error(what)}
   let runs=0
   const test=(state,label)=>{
    g=state;g.started=true;g.keep.lv=1+runs%3
    const mill=g.b.find(b=>!b.red&&b.k===2)
    g.stock[6]=40;g.add(7,1070,center+130);g.staff()
    const gold=g.stock[0],stone=g.stock[2]
    check(g.trade(2,true,30)&&g.trade(2,false,30)&&g.stock[2]===stone&&g.stock[0]===gold-27,label+' rates')
    check(marketPanel().includes('quantity:100'),label+' market')
    show('store')
    check(fieldRunning()&&$('panel').querySelector('[data-a="supplies"]'),label+' routes')
    const timber=g.stock[1]
    ship(g,mill,1,6)
    const trip=(g.config?g.carts:g.haulers)[0]
    let drop=false,home=false
    for(let i=0;i<600;i++){
     advanceFreight(g,.05)
     markDepartures();addVillagers([],mill);addVillagers([],g.keep)
     const pose=deliveryPose(trip)
     if(trip.phase==='unload'){
      const door=storageDoor(g.keep)
      check(pose.docked&&pose.face===-1&&dist({x:pose.x-15,y:pose.y},door)<1,label+' door')
      check(g.stock[1]===timber+(g.config?0:6),label+' credit')
      drop=true
     }
     if(trip.phase==='back'&&!g.haulers.includes(trip)){
      home=dist(pose,benchPoint(mill,0))<1;break
     }
    }
    check(drop&&home&&g.stock[1]===timber+6,label+' trip')
    runs++
   }
   for(let n=1;n<missions.length;n++)test(setupBattle({mode:1,map:missions[n][4],mission:n,difficulty:2,lord:0}),'mission '+n)
   for(let map=0;map<regions.length;map++)test(setupBattle({map,mode:0,difficulty:2,lord:0,fog:true}),'map '+map)
   selectRegion(0)
   for(let i=0;i<4;i++)test(new Realm(i),'classic '+i)
   return {runs}
  })()`))
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
