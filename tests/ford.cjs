// Audit 19a. Compare two Mission 5 routes without changing recruitment,
// reserves or the first departure. Both use the full map's ground orders.
const assert=require('node:assert/strict')
const campaign=require('./story.cjs')
const {at,cell,dist,free,nav}=require('./realm.cjs')

function advance(g,force,p,append){
 // As in the overview tap handler, snap the hall to nearby open ground.
 const grid=nav(g,false)
 const goal=grid[cell(p.x,p.y)]?at(free(grid,p)):p
 assert(dist(goal,p)<=113)
 g.order(force,goal,'advance',1,append)
}
function run(difficulty,south){
 let game,first,departures=0,nearest=Infinity,shots=0
 // Count only the original detachment on first contact. A later sortie
 // cannot mask its losses. Accumulate actual HP lost across hall repairs.
 let firstIds,arrival,hallDamage=0
 function sortie(g,force){
  if(!first){
   first=[g.t,force.length,force.filter(u=>u.kind===2).length]
   firstIds=new Set(force.map(u=>u.id))
   const hit=g.hit.bind(g)
   g.hit=(u,target,...args)=>{
    const hall=target===g.foe,before=target.hp
    hit(u,target,...args)
    if(hall)hallDamage+=before-Math.max(0,target.hp)
   }
   const strike=g.strike.bind(g)
   g.strike=(u,target,range)=>{
    if(!u.red&&u.kind===2&&target===g.foe)shots++
    return strike(u,target,range)
   }
  }
  departures++
  if(south)advance(g,force,g.estates[2],false)
  advance(g,force,g.foe,south)
  assert(force.every(u=>u.cmd==='advance'&&!u.focus&&u.jobs.length===Number(south)))
  if(south)assert(force.every(u=>u.jobs[0].cmd==='advance'&&!u.jobs[0].focus))
 }
 function observe(g){
  game=g
  if(first&&!arrival&&g.foe){
   const alive=g.soldiers.filter(u=>firstIds.has(u.id))
   if(alive.some(u=>dist(u,g.foe)<670))arrival=[g.t.toFixed(2),first[1]-alive.length]
  }
  if(first&&g.foe)for(const u of g.soldiers)if(u.kind===2)nearest=Math.min(nearest,dist(u,g.foe))
 }
 const victory=campaign(5,{difficulty,sortie,observe,ticks:24000})
 assert(first&&first[2]>0&&Number.isFinite(nearest))
 console.log([difficulty,south?'amber':'direct',game.end||'timeout',game.t.toFixed(2),
  first[0].toFixed(2),first[1],first[2],departures,Math.round(nearest),shots,game.kills,...(arrival||['-','-']),Math.round(hallDamage)].join(','))
 return {first,victory}
}
console.log('tier,route,result,seconds,departure_s,force,catapults,sorties,nearest_catapult,hall_shots,kills,first_entry_s,lost_before_entry,hall_hp_removed')
for(const d of process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4]){
 assert(Number.isInteger(d)&&d>=0&&d<=4)
 const direct=run(d,false),amber=run(d,true)
 assert.deepEqual(amber.first,direct.first)
 assert(direct.victory,'Mission 5 direct route failed on tier '+d)
 assert(amber.victory,'Mission 5 via Amber Fields failed on tier '+d)
}
