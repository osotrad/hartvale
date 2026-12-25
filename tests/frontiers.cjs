const assert=require('node:assert/strict')
const R=require('./realm.cjs')
let checks=0
for(let map=0;map<R.regions.length;map++)for(let rivals of [1,2,3]){
 const g=R.setupBattle({mode:0,map,difficulty:2,lord:0,rivals})
 const f=R.field,m=R.nav(g,false)
 assert.equal(g.config.layout,R.layouts[map])
 assert.equal(f.w/f.h,1.75)
 const start=g.soldiers[0],bridges=[]
 for(let [j,lanes] of f.channels.entries())for(let y of lanes){
  const x=f.stream(y,j)
  for(let a of [-145,0,145])bridges.push({x:x+a,y})
  assert(!R.ground({x,y}))
 }
 for(let p of [...g.u,...g.estates,...bridges]){
  assert(!m[R.cell(p.x,p.y)],JSON.stringify({map,rivals,p}))
  assert(R.path(m,start,p).length,'unreachable '+JSON.stringify({map,rivals,p}))
  checks++
 }
 for(let id of g.factions()){
  const own=R.nav(g,id),site=g.b.find(b=>b.red===id&&b.k===2)
  assert(R.path(own,R.at(R.free(own,site)),R.at(R.free(own,g.seat(id)))).length,'blocked cart')
  checks++
 }
 if(f.layout===2)assert(f.water(f.w/2+330,230)&&!R.ground({x:f.w/2+330,y:230}))
 // Surveying another map cannot replace the current match's navigation grid.
 R.geography(0,1,0)
 assert.strictEqual(R.field,f)
}
console.log(checks,'reachable starts, estates, bridge approaches and supply routes in 48 deployments')
for(let map=0;map<R.regions.length;map++){
 const g=R.setupBattle({mode:4,map,difficulty:2,lord:0})
 assert.equal(g.b.filter(b=>b.k===16).length,13,'siege wall missing in '+map)
 for(let b of g.b.filter(b=>b.k!==16))assert(R.ground(b,30),'blocked siege site in '+map)
}
console.log('All 16 siege maps have complete wall rings and clear starting plots')

// Check that terrain caching and depth merging preserve each deployment.
require('./terrain.cjs')
