// Manual comparison only. The browser, thermal state and CPU quota affect timing.
// Run each version separately, once with BASE=1 for the build 13 bundle.
const {chromium}=require('playwright')
;(async()=>{
 const b=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox','--disable-gpu']})
 try{
 const p=await b.newPage({viewport:{width:904,height:406},deviceScaleFactor:2.625,isMobile:true,hasTouch:true,locale:'ar'})
 const errors=[]
 p.on('pageerror',e=>errors.push(e.message))
 await p.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BASE?'work/v013/dist/Hartvale.html':'dist/Hartvale.html'}))
 await p.goto('https://hartvale.test/index.html');await p.waitForFunction(()=>$('loading').hidden)
 const cdp=await p.context().newCDPSession(p)
 await cdp.send('Emulation.setCPUThrottlingRate',{rate:+process.env.CPU||4})
 const experiment=await p.evaluate(()=>{
  const r=setupBattle({mode:0,map:4,difficulty:2,lord:0,rivals:3,fog:false})
  r.started=true;r.stock[6]=25
  for(let i=0;i<3;i++)r.add(1,390+120*i,center+201)
  const jobs=[2,3,10,14,4,6,5,14,2,3,22,35]
  for(let [i,k] of jobs.entries())r.add(k,935+(i%4)*145,center-131+Math.floor(i/4)*131)
  r.staff();changeRealm(r);cam.x=1150;cam.z=1;constrain()
  const draw=render,tick=fieldTick,blit=c.drawImage.bind(c)
  window.counts=[0,0,0,0,0]
  c.drawImage=(...a)=>{counts[0]++;blit(...a)}
  render=()=>{const t=performance.now();draw();counts[1]+=performance.now()-t;counts[3]++}
  fieldTick=()=>{const t=performance.now();tick();counts[2]+=performance.now()-t;counts[4]++}
  return [graphicsTier(),canvas.width,canvas.height,g.u.length,g.b.length,Z,g.config]
 })
 console.log(JSON.stringify(experiment))
 for(const stage of ['village','sweep','wide','full','perf','perfWide']){
  console.log(stage,await p.evaluate(async stage=>{
   if(stage==='perf'){show('menu');show('volume');show('graphics');action('quality:0');closePanel()}
   const pose=ms=>{
    cam.z=stage==='full'?.15:stage.toLowerCase().includes('wide')?.59:1
    cam.x=stage==='sweep'?1780+Math.sin(ms/950)*1200:1150
    cam.y=center;constrain()
   }
   pose(0)
   const next=()=>new Promise(resolve=>requestAnimationFrame(resolve))
   const first=await next()
   while((await next())-first<1200){}
   const samples=[]
   let end=await next(),start=end,t=g.t
   counts.fill(0)
   while(end-start<6000){
    if(stage==='sweep')pose(end-start)
    const now=await next();samples.push(now-end);end=now
   }
   samples.sort((a,b)=>a-b)
   const [calls,paint,logic,n,ticks]=counts
   return JSON.stringify({size:[canvas.width,canvas.height],fps:(samples.length*1000/(end-start)).toFixed(2),p95:samples[Math.floor(samples.length*.95)].toFixed(1),gap:samples.at(-1).toFixed(1),images:Math.round(calls/n),paint:(paint/n).toFixed(1),logic:(logic/n).toFixed(1),sim:(g.t-t).toFixed(1),ticks,dialog})
  },stage))
 }
 if(errors.length)throw Error(errors.join('\n'))
 }finally{await b.close()}
})()
