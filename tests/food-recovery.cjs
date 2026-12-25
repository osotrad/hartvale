// E5. Reproduce the four-resident deadlock. The council can move one
// existing worker without turning off a building or crediting any stock.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function settlement(mode){
 R.selectRegion()
 const g=mode==='classic'?new R.Realm(0):R.setupBattle({map:0,mode:0,rivals:3,lord:0,difficulty:2})
 if(mode==='winter')g.config.mission=11
 g.stock[3]=0;g.stock[6]=4;g.tasks=9
 g.add(3,963,1040)
 g.add(14,564,1510)
 g.staff()
 return g
}
function reload(g){
 return Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
}
for(const mode of ['classic','freight','winter']){
 let g=settlement(mode)
 const id=g.idleOrchard.id
 assert.equal(g.idle,0)
 for(let i=0;i<3;i++)g.harvest()
 assert.equal(g.stock[3],0)
 assert.equal(g.count(14),0)
 const before=g.stock.slice(),order=g.b.map(b=>b.id)
 const rivals=()=>g.b.filter(b=>b.red).map(b=>[b.id,b.active])
 const initial=rivals()
 assert(g.reserveOrchard(true))
 assert(!g.reserveOrchard(true))
 assert.equal(g.orchardId,id)
 assert.equal(g.count(14),1)
 assert.equal(g.count(3),0)
 assert.equal(g.busy,3)
 assert.deepEqual(g.stock,before)
 assert.deepEqual(g.b.map(b=>b.id),order)
 assert.deepEqual(rivals(),initial)
 g=reload(g);g.staff()
 assert.equal(g.orchardId,id)
 g.harvest()
 if(mode!=='classic'){
  assert.equal(g.stock[3],0)
  const cart=g.carts.find(c=>c.source===id)
  assert.equal(cart.amount,mode==='winter'?3:6)
  for(let j=0;j<120;j++)R.advanceFreight(g,.05)
  assert.equal(g.stock[3],cart.amount)
 }else assert.equal(g.stock[3],3)
 assert(g.reserveOrchard(false))
 assert(!g.reserveOrchard(false))
 assert(!g.orchardId)
 assert(g.count(3))
 assert(!g.reserveOrchard(true))
}
{
 const g=settlement('freight')
 const orchard=g.idleOrchard
 const rival=g.add(14,1500,1000,true)
 rival.lv=3
 for(const attr of ['off','left','hp']){
  const saved=orchard[attr]
  orchard[attr]=attr==='hp'?0:1
  assert(!g.reserveOrchard(true))
  orchard[attr]=saved
 }
 const better=g.add(14,1000,1210)
 better.lv=2
 g.staff()
 assert(g.reserveOrchard(true))
 assert.equal(g.orchardId,better.id)
 better.off=true;g.staff()
 assert(!g.orchardId&&!better.active&&better.off)
 assert(g.reserveOrchard(true))
 assert.equal(g.orchardId,orchard.id)
 g.b=g.b.filter(b=>b!==orchard);g.staff()
 assert(!g.orchardId&&!better.active&&better.off)
}
console.log('E5 orchard priority, Classic, deliveries, winter, reload and cancellation passed')
