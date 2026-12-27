// E2. Measure real animation callbacks with 50 ms ticks, HUD and autosaves.
// The time series is diagnostic, never an absolute threshold on hosted runners.
const assert=require('node:assert/strict')
module.exports=async function battlefield(browser,seconds=60){
 assert(Number.isFinite(seconds)&&seconds>0,'E2_SECONDS must be a positive duration')
 const page=await browser.newPage({viewport:{width:1280,height:800},deviceScaleFactor:1,locale:'en-US'})
 try{
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BUNDLE?'dist/Hartvale.html':'game/'+new URL(r.request().url()).pathname.slice(1)}))
  const begin=Date.now()
  await page.goto('https://hartvale.test/index.html')
  await page.waitForFunction(()=>document.getElementById('loading').hidden)
  console.log('E2 browser',browser.version(),'cold navigation to ready ms',Date.now()-begin)
  const maps=await page.evaluate(async()=>{
   const frame=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve()))
   const rows=[]
   for(const id of [4,4,7,6,0]){
    await frame()
    const t=performance.now()
    const state=setupBattle({mode:3,map:id,difficulty:2,lord:0})
    const setup=performance.now()
    changeRealm(state)
    const submitted=performance.now()
    await frame();await frame()
    rows.push([id,Math.round(setup-t),Math.round(submitted-setup),Math.round(performance.now()-t),groves.length])
   }
   return rows
  })
  console.log('E2 map,setup,entry,two-frames,plants',JSON.stringify(maps))
  assert.equal(maps[0][4],maps[1][4])
  for(const [count,fog,place,moving=false] of [
   [18,false,false],[210,false,false],[210,true,false],[18,false,true],
   [210,false,false,true],[210,true,false,true],[210,false,true,true],[210,true,true,true]
  ]){
   const row=await page.evaluate(async({count,fog,place,moving,seconds})=>{
    const state=setupBattle({mode:place&&!moving?3:0,map:place&&!moving?4:0,difficulty:2,lord:0,fog})
    // No reinforcements. The two ranks stay within scout sight but outside
    // weapon range. No effects, selection highlights or combat casualties.
    state.u=[];state.thinkAt=1e6
    for(let i=0;i<count;i++){
     const red=(moving||!place)&&i>=count/2,j=i%(count/2),col=Math.floor(j/15)
     const kind=col===0&&j%5===2?9:(j*7)%23
     const x=1450+(red?1:-1)*(205+col*28),y=center+(j%15-7)*28
     const u=state.unit(kind,x,y,red)
     if(moving){
      const end={x,y:y+150}
      state.issue(u,{...end,cmd:'move'})
      u.patrol=[{x,y},end]
     }else state.issue(u,{x,y,cmd:'hold'})
    }
    reveal(state)
    state.started=true;changeRealm(state)
    Object.assign(cam,{x:place?MW/2:1450,y:center,z:place?.15:1});constrain()
    if(place){mode='place';pick=9;ghost={x:717,y:1083}}
    const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
    const duration=count===210?seconds:Math.min(3,seconds)
    const warm=await next()
    while(await next()-warm<Math.min(duration,4)*1000){}
    const intervals=[],t=g.t,previous=g.u.map(u=>u.stride)
    let last=await next(),start=last
    while(last-start<duration*1000){
     const now=await next()
     intervals.push(now-last);last=now
    }
    intervals.sort((a,b)=>a-b)
    const rounded=v=>Math.round(v*100)/100
    const moved=g.u.filter((u,i)=>u.stride>previous[i]).length
    return {count,fog,place,moving,moved,frames:intervals.length,elapsed:rounded(last-start),fps:rounded(1000*intervals.length/(last-start)),
     median:rounded(intervals[Math.floor(intervals.length*.5)]),p95:rounded(intervals[Math.floor(intervals.length*.95)]),
     simulated:rounded(g.t-t),visible:g.u.filter(u=>visible(u)&&inView(u)).length}
   },{count,fog,place,moving,seconds})
   console.log('E2 active',JSON.stringify(row))
   assert(row.frames>0&&row.simulated>0)
   if(moving){
    assert(row.moved>count/2,'moving benchmark needs live movement')
    assert(row.visible>count/2,'moving benchmark needs visible troops')
   }else assert.equal(row.visible,count)
  }
  await page.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const previous=surface,oldAtlas=atlas
   landscape()
   check(surface===previous&&atlas===oldAtlas,'unchanged terrain was repainted')
   changeRealm(setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:true,rivals:3}))
   check(surface!==previous&&atlas!==oldAtlas,'different battlefield reused stale terrain')
   // Read the cached wall at the far end, where accumulated drift is greatest.
   for(const dx of [-12,0,12])for(const dy of [-300,300]){
    const wall={a:{x:400,y:500},b:{x:400+dx,y:500+dy}}
    stone(wall)
    const {el,X,Y}=masonry.get(wall)
    const x=wall.b.x-X-dx*.08,y=wall.b.y-Y-dy*.08-33
    check(el.getContext('2d').getImageData(Math.round(x*2),Math.round(y*2),1,1).data[3]>220,'wall cap missed endpoint')
   }
   for(const id of [true,2,3])g.seat(id).exposed=g.seat(id).discovered=false
   show('world')
   check(!document.querySelector('.mapLegend'),'unknown castles in legend')
   g.seat(2).discovered=true;show('world')
   check(document.querySelector('.mapLegend')?.textContent===rivalLabel(2),'remembered castle missing')
   g.config.fog=false
   for(const lang of [false,true]){
    arabic=lang;direction();show('world')
    const markers=[...document.querySelectorAll('.mapLegend span')]
    check(markers.length===3&&markers.every((m,i)=>m.textContent===rivalLabel([true,2,3][i])),'wrong map key')
   }
   closePanel();g.config.fog=true
   const original=g
   try{
    const scout={kind:9,hp:10,x:1000,y:1000}
    g=Object.assign(Object.create(original),{b:[],u:[scout],estates:[]})
    const alpha=x=>fogLayer.mask.getContext('2d').getImageData(x/10,100,1,1).data[3]
    fogLayer()
    check(alpha(1000)===0&&alpha(1450)<10,'missing scout sight')
    scout.kind=0;fogLayer()
    check(alpha(1450)>180,'stale scout radius')
    scout.x=2500;fogLayer()
    check(alpha(1000)>180&&alpha(2500)===0,'stale position')
    scout.hp=0;fogLayer()
    check(alpha(2500)>180,'stale sight after death')
    const tower={k:9,hp:40,x:1000,y:1000,left:1}
    g.b.push(tower);fogLayer()
    check(alpha(1000)>180,'construction granted sight')
    tower.left=0;fogLayer()
    check(alpha(1000)===0,'completed tower missing sight')
    tower.red=2;fogLayer()
    check(alpha(1000)>180,'rival tower granted sight')
    g.u=[true,2,3].map((red,i)=>({x:800+600*i,y:800,kind:0,red,exposed:true}))
    g.b=[{x:2600,y:800,k:1,red:2,discovered:true},original.seat(3)]
    g.estates=[{x:3200,y:800,owner:-1,lord:3}]
    const map=document.createElement('canvas')
    map.width=672;map.height=384
    const rgb=x=>Array.from(map.getContext('2d').getImageData(x*map.width/MW,800*map.height/MH,1,1).data.slice(0,3)).join(',')
    for(const mini of [true,false]){
     chart(map,mini)
     check(rgb(800)==='255,84,60'&&rgb(1400)==='199,115,255'&&rgb(2000)==='255,171,72','coalition colors')
     check(rgb(2600)==='184,167,148'&&rgb(3200)==='255,171,72','hidden building or estate color')
     g.u[1].exposed=false;chart(map,mini)
     check(rgb(1400)!=='199,115,255','hidden unit on map')
     g.u[1].exposed=true
    }
   }finally{g=original}
  })
  console.log('E2 terrain reuse, six wall directions, fog invalidation and both map palettes passed')
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
