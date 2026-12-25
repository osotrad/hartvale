// Audit 19a. Run one difficulty per process, or all five with no argument.
// Record a single deterministic attempt per cell, including defeats and timeouts.
const assert=require('node:assert/strict')
const campaign=require('./story.cjs')
function attempt(mission,difficulty,strategy='standard'){
 let launch,contact,reward,wait=0,losses=0,previous=[],end
 const round=t=>t==null?'':Math.round(t*20)/20
 function observe(g){
  end=g
  if(strategy==='challenge')g.challenge()
  if(g.wave)launch??=g.t
  if(g.pending)reward??=g.t
  if(!contact&&g.raiders.some(u=>Math.hypot(u.x-g.keep.x,u.y-g.keep.y)<640))contact=g.t
  if(g.wave&&!g.raid&&!g.end)wait++
  const units=g.soldiers
  for(const u of previous)if(u.hp<=0)losses++
  previous=units
 }
 // M10 uses Aldric (index 0) from the in-game deployment, unlike the
 // standalone Blackwater regression against Elara. Allow 20 minutes per run.
 campaign(mission,{strategy,difficulty,lord:0,ticks:24000,observe})
 assert(end&&end.difficulty===difficulty)
 return [mission,difficulty,strategy,end.end||'timeout',round(end.t),round(launch),round(contact),round(reward),round(wait/20),losses,end.wave,end.kills]
}
const tiers=process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4]
for(const d of tiers){
 assert(Number.isInteger(d)&&d>=0&&d<=4)
 for(let m=1;m<=24;m++){
  const row=attempt(m,d)
  console.log(row.join(','))
  if(m===23){
   const quick=attempt(m,d,'challenge')
   console.log(quick.join(','))
   assert(quick[3]==='Victory'&&quick[10]===5&&quick[5]===row[5])
  }
  if(row[3]==='Victory')continue
  // Keep the original result and try one documented alternative.
  const retry=attempt(m,d,m===7?'steel':m===10?'siege':'rush')
  console.log(retry.join(','))
  if(retry[3]!=='Victory')process.exitCode=1
 }
}
