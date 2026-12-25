// E2. Measure real animation callbacks with 50 ms ticks, HUD and autosaves.
// The time series is diagnostic, never an absolute threshold on hosted runners.
const assert=require('node:assert/strict')
module.exports=async function battlefield(browser,seconds=60){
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
  for(const [count,fog,place] of [[18,false,false],[210,false,false],[210,true,false],[18,false,true]]){
   const row=await page.evaluate(async({count,fog,place,seconds})=>{
    const state=setupBattle({mode:place?3:0,map:place?4:0,difficulty:2,lord:0,fog})
    // No reinforcements. The two ranks stay within scout sight but outside
    // weapon range. No effects, selection highlights or combat casualties.
    state.u=[];state.thinkAt=1e6
    for(let i=0;i<count;i++){
     const red=!place&&i>=count/2,j=i%(count/2),col=Math.floor(j/15)
     const kind=col===0&&j%5===2?9:(j*7)%23
     const x=1450+(red?1:-1)*(205+col*28),y=center+(j%15-7)*28
     const u=state.unit(kind,x,y,red)
     state.issue(u,{x,y,cmd:'hold'})
    }
    reveal(state)
    state.started=true;changeRealm(state)
    Object.assign(cam,{x:place?MW/2:1450,y:center,z:place?.15:1});constrain()
    if(place){mode='place';pick=9;ghost={x:717,y:1083}}
    const next=()=>new Promise(resolve=>requestAnimationFrame(()=>resolve(performance.now())))
    const duration=count===210?seconds:Math.min(3,seconds)
    const warm=await next()
    while(await next()-warm<Math.min(duration,4)*1000){}
    const intervals=[],t=g.t
    let last=await next(),start=last
    while(last-start<duration*1000){
     const now=await next()
     intervals.push(now-last);last=now
    }
    intervals.sort((a,b)=>a-b)
    const rounded=v=>Math.round(v*100)/100
    return {count,fog,place,frames:intervals.length,elapsed:rounded(last-start),fps:rounded(1000*intervals.length/(last-start)),
     median:rounded(intervals[Math.floor(intervals.length*.5)]),p95:rounded(intervals[Math.floor(intervals.length*.95)]),
     simulated:rounded(g.t-t),visible:g.u.filter(u=>visible(u)&&inView(u)).length}
   },{count,fog,place,seconds})
   console.log('E2 active',JSON.stringify(row))
   assert(row.frames>0&&row.simulated>0)
   assert.equal(row.visible,count)
  }
  assert.deepEqual(errors,[])
 }finally{await page.close()}
}
