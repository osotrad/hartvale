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
// A real enclosure, not a forced stuck flag. Close while two loads are moving.
{
 const g=R.setupBattle({mode:0,map:0,rivals:3,difficulty:2,lord:1,fog:true})
 const mill=g.add(2,1450,1280),gate=g.add(15,1250,1280)
 for(const [x,y,X,Y] of [[1250,1100,1630,1100],[1630,1100,1630,1460],[1630,1460,1250,1460],[1250,1100,1250,1240],[1250,1320,1250,1460]]){
  const wall=g.add(16,(x+X)/2,(y+Y)/2)
  wall.a={x,y};wall.b={x:X,y:Y}
 }
 const line=R.supplyLines(g).find(l=>l.b.id===mill.id)
 const [guard]=R.patrolLine(g,line,[g.soldiers[0]])
 Object.assign(guard,{x:line.start.x,y:1230})
 R.ship(g,mill,1,6)
 for(let i=0;i<10;i++)R.advanceFreight(g,.05)
 R.ship(g,mill,1,6);R.advanceFreight(g,.05)
 gate.closed=true;g.rev++;R.advanceFreight(g,.05)
 assert.equal(g.carts.length,2)
 assert(g.carts.every(c=>c.stuck&&c.x>gate.x))
 R.refreshPatrols(g)
 assert.equal(guard.supplyPost,mill.id,'a closed gate must not dismiss the patrol')
 assert.equal(guard.cmd,'hold')
 const extra=copy(g)
 R.ship(extra,extra.b.find(b=>b.id===mill.id),1,6)
 assert.equal(extra.carts.length,3,'new timber stays at source, not in a stranded load')
 R.advanceFreight(extra,.05)
 R.ship(extra,extra.b.find(b=>b.id===mill.id),1,6)
 assert.deepEqual(extra.carts.map(c=>c.amount),[6,6,12])
 const behind=copy(g)
 behind.carts=[{...behind.carts[0],x:1274,y:1170}]
 Object.assign(behind.u.find(u=>u.red===3),{x:1226,y:1170})
 R.advanceFreight(behind,.05)
 assert.equal(behind.carts.length,1,'no looting across a solid wall')
 const hostile=copy(g)
 hostile.b.find(b=>b.id===gate.id).red=3
 hostile.rev++
 R.advanceFreight(hostile,.05)
 assert(hostile.carts.every(c=>c.stuck),'civilian carts cannot breach enemy gates')
 const attacker=g.u.find(u=>u.red===3)
 const {x,y}=g.carts[0]
 Object.assign(attacker,{x:x-24,y})
 R.advanceFreight(g,.05)
 assert.equal(g.carts.length,2,'a nearby guard screens both loads')
 // Lose the lead rival. Preserve the guard and both loads in a mid-blockage save.
 g.truce=60;g.seat(true).hp=0;g.fight(.05)
 assert.equal(g.foe.red,2)
 for(const keepGuard of [true,false]){
  const r=copy(g),sentry=r.u.find(u=>u.id===guard.id),door=r.b.find(b=>b.id===gate.id)
  const wood=r.stock[1],third=r.side(3).stock[1],second=r.side(2).stock[1]
  R.refreshPatrols(r)
  if(!keepGuard)r.issue(sentry,{x:sentry.x,y:sentry.y,cmd:'guard'})
  R.advanceFreight(r,.05)
  assert.equal(r.carts.length,2,'peace protects even an unguarded load')
  r.endTruce();R.advanceFreight(r,.05)
  assert.equal(r.carts.length,keepGuard?2:1)
  r.u.find(u=>u.id===attacker.id).x=r.seat(3).x
  door.closed=false;r.rev++;R.refreshPatrols(r)
  assert.equal(!!sentry.patrol,keepGuard)
  const crossings=new Set()
  for(let i=0;i<300;i++){
   R.advanceFreight(r,.05)
   for(const cart of r.carts){
    assert.equal(R.nav(r,false)[R.cell(cart.x,cart.y)],0)
    if(Math.abs(cart.x-door.x)<3){
     crossings.add(cart)
     assert(Math.abs(cart.y-door.y)<40)
    }
   }
  }
  const lost=keepGuard?0:6
  assert.equal(crossings.size,keepGuard?2:1)
  assert.equal(r.carts.length,0)
  assert.equal(r.stock[1]-wood,12-lost)
  assert.equal(r.side(3).stock[1]-third,lost)
  assert.equal(r.side(2).stock[1],second)
  assert.equal(r.freight.delivered[1],12-lost)
  assert.equal(r.freight.lost[1],lost)
  assert.equal(r.side(3).freight?.taken[1]||0,lost)
 }
}
console.log('Gate closure, guarded and unguarded loads, peace, succession and reopening passed')
