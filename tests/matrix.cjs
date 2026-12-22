// Cross all map/difficulty pairs, alternating between the eight lord profiles.
// The player deliberately stays idle. This detects blocked routes, insolvent
// openings and opponents that fail to finish off an unprotected settlement.
const {setupBattle,regions}=require('./realm.cjs')
const assert=require('node:assert/strict')
let results=[]
const offset=Number(process.argv[2]||0)
for(let map=0;map<regions.length;map++)for(let difficulty=0;difficulty<5;difficulty++){
 const lord=(map*3+difficulty+offset)%8
 let g=setupBattle({mode:0,map,difficulty,lord,fog:(map+difficulty)%2===0})
 let mustered=0,foundation=0
 for(let tick=1;tick<=12000&&!g.end;tick++){
  g.tick(.05)
  if(g.pending){g.boons.push(1);g.pending=false}
  if(tick%20===0){
   if(g.count(8,true)&&!foundation)foundation=Math.round(g.t)
   if(g.wave&&!mustered)mustered=Math.round(g.t)
   for(let side of [g,g.enemy])assert(side.stock.every(q=>Number.isFinite(q)&&q>=0))
   assert(g.u.every(u=>Number.isFinite(u.x+u.y+u.hp)))
  }
 }
 results.push({map,difficulty,lord,foundation,mustered,outcome:g.end,time:Math.round(g.t)})
}
const failures=results.filter(r=>!r.mustered||!r.foundation||r.outcome!=='Fallen')
console.log(results.length,'idle-player matchups. Stalled:',failures)
for(let d=0;d<5;d++){
 const group=results.filter(r=>r.difficulty===d)
 console.log('Tier',d,'mean attack at',Math.round(group.reduce((v,r)=>v+r.mustered,0)/group.length),'seconds')
}
assert.equal(failures.length,0)
