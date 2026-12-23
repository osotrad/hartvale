const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const match=lord=>R.setupBattle({mode:0,map:6,rivals:3,difficulty:2,lord,fog:true})
const copy=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
const tick=g=>{
 if(g.pending){g.pending=false;g.boons.push(1)}
 g.tick(.05)
}
for(let lord=0;lord<8;lord++){
 const g=match(lord),ids=[true,2,3]
 for(let i=0;i<700;i++)tick(g)
 for(let b of g.b)if(b.red&&[2,14,6,7].includes(b.k))g.hit(g.soldiers[0],b,9999,0,1)
 g.fight(.05);g.carts=[]
 for(let id of ids){
  assert(g.side(id).relief)
  g.side(id).stock.fill(0,0,4)
 }
 let resumed
 for(let i=0;i<4800;i++){
  tick(g)
  if(resumed)tick(resumed)
  if(!lord&&i===1340)resumed=copy(g)
  if(i%20===0)for(let id of ids){
   assert(g.side(id).stock.every(n=>n>=0))
   if(g.t<96){
    assert(!g.b.some(b=>b.red===id&&[2,14].includes(b.k)))
    assert.equal(g.side(id).stock[1],2*(Math.floor(g.t/6)-5))
   }
  }
 }
 if(resumed)assert.equal(JSON.stringify(g),JSON.stringify(resumed))
 for(let id of ids){
  assert(!g.side(id).relief)
  assert(g.count(2,id)&&g.count(14,id)&&g.count(8,id))
  assert(g.side(id).freight.delivered[3]>0)
 }
}
{
 const g=match(3),b=g.b.find(b=>!b.red&&b.k===2),raider=g.u.find(u=>u.red===3)
 const wood=g.side(3).stock[1],lead=g.enemy.stock[1]
 R.ship(g,b,1,6)
 const cart=g.carts[0]
 raider.x=cart.x;raider.y=cart.y
 g.truce=5;R.advanceFreight(g,.05)
 assert.equal(g.carts.length,1)
 g.truce=0;raider.hp=0;R.advanceFreight(g,.05)
 assert.equal(g.carts.length,1)
 raider.hp=raider.max;R.advanceFreight(g,.05)
 assert.equal(g.side(3).stock[1],wood+6)
 assert.equal(g.enemy.stock[1],lead)
 assert.equal(g.freight.lost[1],6)
 assert.equal(g.side(3).freight.taken[1],6)
 const line=R.supplyLines(g)[0],guards=R.patrolLine(g,line,[])
 assert.equal(guards.length,2)
 assert(guards.every(u=>u.patrol.length===2&&u.supplyPost===b.id))
 Object.assign(guards[0],line.start)
 R.ship(g,b,1,6);R.advanceFreight(g,.05)
 assert.equal(g.carts.length,1)
 const saved=copy(g)
 R.refreshPatrols(saved)
 assert.equal(saved.soldiers.filter(u=>u.supplyPost).length,2)
 assert.deepEqual(saved.freight,g.freight)
 g.issue(guards[0],{...line.start,cmd:'hold'})
 assert(!guards[0].supplyPost)
 R.advanceFreight(g,.05)
 assert.equal(g.freight.lost[1],12)
 for(let i=0;i<6;i++){R.ship(g,b,1,6);R.advanceFreight(g,.05)}
 assert.equal(g.freight.events.length,6)
 assert.equal(g.freight.lost[1],48)
 const depot=g.add(25,b.x+32,b.y-120)
 g.staff();R.refreshPatrols(g)
 assert(R.dist(guards[1].patrol[0],depot)<100)
 depot.off=true;g.staff();R.refreshPatrols(g)
 assert.deepEqual(guards[1].patrol[0],line.end)
 b.off=true;g.staff();R.refreshPatrols(g)
 assert(!guards[1].supplyPost)
}
{
 const g=match(0),b=g.b.find(b=>b.red===true&&b.k===2)
 R.ship(g,b,1,6)
 let {x,y}=g.carts[0]
 Object.assign(g.soldiers[0],{x,y})
 R.advanceFreight(g,.05)
 assert.equal(g.freight.taken[1],6)
 g.soldiers[0].x=g.keep.x
 g.add(7,g.foe.x+140,g.foe.y+200,true);g.staff()
 g.enemy.stock[3]=0
 const gold=g.enemy.stock[0]
 R.manageSupplies(g,true)
 assert.equal(g.enemy.stock[0],gold-9)
 assert.equal(g.enemy.stock[3],10)
 const sent=g.u.filter(u=>u.escortUntil)
 assert.equal(sent.length,2)
 assert(sent.every(u=>R.dist(u.home,{x,y})<100&&!u.focus))
}
console.log('24 recoveries, resumed simulation, market purchases, fog, truce, coalition cargo, escorts and depot rerouting passed')
