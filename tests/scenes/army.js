// Diagnostic only. Included in the instrumentation APK, never in the game.
'use strict'
window.armySample=async function(scene,seconds){
 if(scene==='march'){
  Object.assign(graphics,graphicsPresets[0],{reduced:false})
  adaptiveField.reset();resize();titleEffects()
 }
 const tick=fieldTick,paint=render,image=c.drawImage
 let ticks=[],frames=[],images=0
 fieldTick=()=>{const t=performance.now();tick();ticks.push(performance.now()-t)}
 render=()=>{const t=performance.now();paint();frames.push(performance.now()-t)}
 c.drawImage=(...args)=>{images++;image.apply(c,args)}
 try{
  const battle=scene==='battle'
  const state=setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:scene!=='march'})
  state.u=[];state.thinkAt=1e6
  for(let i=0;i<210;i++){
   const red=i>=105,j=i%105,col=Math.floor(j/15)
   const kind=col===0&&j%5===2?9:(j*7)%23
   const x=1450+(red?1:-1)*((battle?65:205)+col*28),y=center+(j%15-7)*26
   const u=state.unit(kind,x,y,red)
   if(battle)state.issue(u,{x:1450+(red?-160:160),y,cmd:'advance'})
   else{
    const end={x,y:y+65}
    state.issue(u,{...end,cmd:'move'})
    u.patrol=[{x,y},end]
   }
  }
  reveal(state);state.started=true;changeRealm(state)
  Object.assign(cam,{x:1450,y:center,z:1});constrain()
  if(scene==='place'){mode='place';pick=9;ghost={x:1600,y:center}}
  if(battle)selectUnits(g.soldiers)
  const frame=()=>new Promise(resolve=>requestAnimationFrame(resolve))
  const warm=await frame()
  while(await frame()-warm<1000){}
  const firstPeak=Math.max(...frames)
  const intervals=[],t=g.t
  let last=await frame(),begin=last
  ticks=[];frames=[];images=0
  while(last-begin<seconds*1000){
   if(scene==='sweep'){
    cam.x=1450+300*Math.sin((last-begin)/600);constrain()
   }
   const now=await frame();intervals.push(now-last);last=now
  }
  const stats=series=>{
   const v=series.sort((a,b)=>a-b)
   return [v.reduce((x,y)=>x+y,0)/v.length,v[Math.floor(.95*v.length)],v.at(-1)].map(n=>+n.toFixed(1))
  }
  const hits=g.u.filter(u=>u.hp<u.max).length+210-g.u.length
  return {fps:+(1000*intervals.length/(last-begin)).toFixed(1),gap:stats(intervals),tick:stats(ticks),
   draw:stats(frames),images:Math.round(images/intervals.length),first:+firstPeak.toFixed(1),
   simulated:+(g.t-t).toFixed(2),scale:adaptiveField.level,hits}
 }finally{
  fieldTick=tick;render=paint;c.drawImage=image
 }
}
window.watchArmyTap=()=>{
 window.armyTap=-1
 $('stock').addEventListener('pointerdown',e=>{
  const start=e.timeStamp
  $('stock').addEventListener('click',()=>requestAnimationFrame(()=>{
   if(dialog==='store')window.armyTap=Math.round(performance.now()-start)
  }),{once:true})
 },{once:true})
}
