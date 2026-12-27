require('./opening.cjs')
require('./defenders.cjs')
require('./raid-pacing.cjs')
require('./food-recovery.cjs')
require('./round-two.cjs')
require('./round-three.cjs')
require('./winter.cjs')
require('./relieve-siege.cjs')
require('./kingdom.cjs')
const {missions,setupBattle,progress,types,regions,nav,cell,at}=require('./realm.cjs')
const assert=require('node:assert/strict')
assert.equal(missions.length,25)
const run=(g,t)=>{for(let i=0;i<t*20&&!g.end;i++){if(g.pending){g.boons.push(0);g.pending=false}g.tick(.05)}}
for(let n=1;n<=24;n++){
 const g=setupBattle({mission:n,map:missions[n][4],mode:1,difficulty:2,lord:n%8})
 assert.equal(g.goal,missions[n][5])
 assert(!progress(g,g.goal).done,'premature win '+n)
 for(let e of g.estates){assert(!nav(g,false)[cell(e.x,e.y)],'blocked estate '+n)}
 for(let u of g.u)assert(!nav(g,u.red)[cell(u.x,u.y)],'blocked start '+n)
 run(g,22)
 assert(!g.end)
 if(n===1){
  for(let i=0;i<3;i++){g.add(1,980,1510+110*i);g.add(14,1100,1510+110*i)}
  run(g,180);assert.equal(g.end,'Victory')
 }
 if(n===2){
  for(let i=0;i<3;i++)g.add(i+4,980,1510+i*105)
  run(g,45);assert.equal(g.end,'Victory')
 }
 if(n===10||n===18||n===24)assert.equal(g.count(16,true),n===10?17:13)
}
for(let i=0;i<regions.length;i++){
 let g=setupBattle({mode:0,map:i,lord:i%8,difficulty:i%5})
 assert.deepEqual(g.stock,g.enemy.stock)
 for(let e of g.estates)assert(!nav(g,false)[cell(e.x,e.y)])
 for(let k=3;k<types.length;k++)g.unit(k,1000,1140+15*k)
 g.order(g.soldiers,g.foe,'advance')
 run(g,6)
 assert(g.u.every(u=>Number.isFinite(u.hp+u.x+u.y)))
}
console.log('24 mission openings, first two victories, 16 regions, unit stats and siege works passed')
{
 const g=setupBattle({mode:1,map:0,lord:4,rivals:3,difficulty:2})
 for(let id of g.factions())assert.deepEqual(g.side(id).stock,g.stock)
 run(g,98)
 for(let id of [true,2,3])assert(g.count(8,id)&&g.u.filter(u=>u.red===id).length>3)
 const clone=Object.assign(Object.create(Object.getPrototypeOf(g)),JSON.parse(JSON.stringify(g)))
 run(g,15);run(clone,15)
 assert.equal(JSON.stringify(g),JSON.stringify(clone))
 for(let i=0;i<3;i++){
  g.hit(g.keep,g.foe,9999,0,1);run(g,.1)
  assert.equal(g.b.filter(b=>b.k===12).length,2-i)
  assert.equal(g.end,i===2?'Victory':'')
 }
 console.log('Four kingdoms, recruitment, saved orders and coalition defeat passed')
}
{
 const g=setupBattle({mode:0,map:2,difficulty:2,lord:3,fog:true})
 assert(!g.foe.exposed)
 const scout=g.unit(9,g.foe.x-120,g.foe.y)
 run(g,1);assert(g.foe.discovered)
 let b=g.add(9,1150,1200,false),u=g.soldiers[2]
 g.issue(u,{x:1095,y:1200,cmd:'move',post:b.id})
 run(g,10);assert.equal(u.garrison,b.id)
 g.issue(u,{x:940,y:1280,cmd:'move'})
 assert(!u.garrison)
 assert(g.carts.some(x=>!x.red)||g.stock[1]>147)
 console.log('Scouting, garrison, withdrawal and freight passed')
}
