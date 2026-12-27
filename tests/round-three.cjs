// NEW-12. A fresh march during peace must not turn into an automatic
// assault. Orders issued before the treaty are covered by fairness.cjs.
const R=require('./realm.cjs')
const assert=require('node:assert/strict')
const match=fog=>R.setupBattle({mode:0,map:0,rivals:1,difficulty:2,lord:1,fog})
for(const fog of [false,true])for(const cmd of ['move','advance'])for(const early of [false,true]){
 const g=match(fog),hall=g.foe
 g.u=[]
 const squad=Array.from({length:10},(_,i)=>g.unit(0,hall.x-880,hall.y-144+i*32))
 assert(g.signTruce())
 const before=JSON.stringify(squad)
 for(const append of [true,false]){
  g.order(squad,{x:hall.x-100,y:hall.y},cmd,0,append)
  assert.equal(JSON.stringify(squad)===before,true,'armed '+cmd+' in fog='+fog)
 }
 for(let i=0;i<(early?20:1200);i++){g.t+=.05;g.fight(.05)}
 if(early)g.endTruce()
 for(let i=0;i<300;i++){g.t+=.05;g.fight(.05)}
 assert(squad.every(u=>u.cmd==='guard'&&R.dist(u,hall)>=670))
 assert.equal(hall.hp,hall.max)
 g.order(squad,hall,cmd)
 assert(squad.every(u=>u.cmd===cmd))
}
{
 const g=match(true),u=g.soldiers[0],hall=g.foe
 assert(g.signTruce())
 g.order([u],{x:1350,y:1280})
 assert.equal(u.cmd,'move')
 g.order([u],{x:1500,y:1280},'move',0,true)
 assert.equal(u.jobs.length,1)
 const before=JSON.stringify(u)
 // A uniform response along the unscouted frontier gives no bearing.
 for(const y of [200,hall.y,2100]){
  g.order([u],{x:hall.x-300,y},'advance',0,true)
  assert.equal(JSON.stringify(u),before)
 }
 hall.discovered=true
 assert(!g.blocksOrder({x:hall.x-300,y:200},'move'))
 // A rotated line with one forbidden slot must be rejected atomically.
 const squad=g.soldiers
 const prev=JSON.stringify(squad)
 g.order(squad,{x:hall.x-700,y:hall.y,angle:Math.PI/2},'move')
 assert.equal(JSON.stringify(squad),prev)
}
// R3-PHYS-01. Building on a distant site cannot unseat a gate archer.
{
 const g=match(false),gate=g.add(15,1320,1280),u=g.unit(1,1320,1280)
 g.issue(u,{x:u.x,y:u.y,cmd:'move',post:gate.id})
 g.fight(.05)
 assert.equal(u.garrison,gate.id)
 gate.closed=true;g.rev++
 assert(R.nav(g,false)[R.cell(u.x,u.y)])
 assert(g.build(7,{x:717,y:1083}))
 assert.equal(u.garrison,gate.id)
 assert.deepEqual([u.x,u.y],[1320,1280])
}
console.log('Round three: treaty expiry, cancellation, fog, queued and rotated marches, and gate crews passed')
