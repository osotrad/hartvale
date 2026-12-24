require('./engines.cjs')
require('./defenses.cjs')
require('./garrison.cjs')

// C/02 and C/05. Count every accessible melee tile, not just a single
// destination. Orthogonal flood fill also covers all legal diagonals because
// the game's navigation rules prohibit crossing blocked corners.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function reachable(g){
 const grid=R.nav(g,false),start=g.soldiers[0]
 const width=R.cell(0,20),queue=[R.cell(start.x,start.y)],seen=new Uint8Array(grid.length)
 seen[queue[0]]=1
 for(let i=0;i<queue.length;i++){
  const k=queue[i]
  if(R.dist(R.at(k),g.foe)<=66+R.types[0][1])return true
  for(const next of [k-1,k+1,k-width,k+width]){
   if(grid[next]===0&&!seen[next]){seen[next]=1;queue.push(next)}
  }
 }
 return false
}
function checkWorks(g,n){
 const walls=g.b.filter(b=>b.k===16&&b.red)
 const gates=g.b.filter(b=>b.k===15&&b.red)
 assert(walls.every(w=>w.active&&!w.left&&R.ground(w.a)&&R.ground(w.b)))
 assert.equal(gates.length,n===10?2:1)
 for(const gate of gates)for(const sign of [-1,1]){
  const p={x:gate.x,y:gate.y+sign*40}
  assert(walls.some(w=>R.dist(p,w.a)<1||R.dist(p,w.b)<1),'unconnected gate')
 }
 assert.equal(reachable(g),false,'intact walls can be bypassed')
 // Destroy the actual gate, not a synthetic hole in the navigation grid.
 const clone=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 for(const [i,door] of gates.entries()){
  clone.hit(clone.soldiers[0],clone.b.find(b=>b.id===door.id),9999,0,1)
  clone.fight(.05)
  assert.equal(reachable(clone),i===gates.length-1,'check each curtain separately')
 }
 const flank=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 const side=flank.b.find(b=>b.k===16&&b.red&&Math.abs(b.x-g.foe.x)<30&&b.y<g.foe.y)
 flank.hit(flank.soldiers[0],side,9999,0,1)
 flank.fight(.05)
 assert(reachable(flank),'side breach must open a path')
}
for(const n of [10,18,24]){
 const g=R.setupBattle({mission:n,map:R.missions[n][4],mode:1,difficulty:2,lord:1})
 assert.equal(g.foe.lv,n===24?3:2)
 checkWorks(g,n)
 for(let i=0;i<440;i++)g.tick(.05)
 checkWorks(g,n)
}
console.log('Story defenses 10, 18 and 24 sealed at deployment and after AI construction. Gate and flank breaches passed.')
for(let map=0;map<R.regions.length;map++){
 const g=R.setupBattle({mode:4,map,difficulty:2,lord:0})
 checkWorks(g,0)
 for(const u of g.u)assert.equal(R.nav(g,u.red)[R.cell(u.x,u.y)],0,'blocked deployment '+map)
 for(const kind of [2,17,19])assert(g.soldiers.some(u=>u.kind===kind))
 // Normal play from here on. Train reinforcements on the harder approaches.
 const reinforce=[5,6,8,10,13].includes(map)
 const training=reinforce?[map===5?19:2,2,1,1,1]:[]
 const defenses=g.b.filter(b=>b.red&&(b.k===15||b.k===16))
 let opened=false
 for(let i=0;i<8100&&!g.end;i++){
  if(g.pending){g.pending=false;g.boons.push(1)}
  if(i%20===0&&training.length&&g.train(training[0]))training.shift()
  if(reinforce?i>=800&&(i-800)%1600===0:i%1200===0)
   g.order(g.soldiers,g.foe,'advance',1,false,g.foe.id)
  g.tick(.05)
  if(!opened){
   opened=defenses.some(b=>b.hp<=0)
   if(!opened)assert.equal(g.foe.hp,g.foe.max)
  }
 }
 assert(opened,'no breach on map '+map)
 assert.equal(g.end,'Victory','assault failed on map '+map)
}
console.log('16 sealed castles, 16 gate breaches, 16 flank breaches and 16 Normal Siege Master victories passed')
