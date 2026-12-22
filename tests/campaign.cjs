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
 if(n===10||n===18||n===24)assert.equal(g.count(16,true),2)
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
