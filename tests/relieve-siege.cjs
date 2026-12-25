// 19b. Reproduce a surviving engine that lost its orders after the assault.
// Check the real AI muster, save boundary and final single payout.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
for(const kind of [2,17,18,19,20,21,22])for(const fog of [true,false]){
 let g=R.setupBattle({mode:2,map:0,lord:0,difficulty:2,fog})
 const engine=g.unit(kind,1630,1280,true)
 engine.raid=true
 g.enemy.stock[1]=0 // Keep construction spending out of the muster comparison.
 g.wave=3;g.t=60;g.next=61
 const reserve=g.u.filter(u=>u.red&&!u.raid)
 reserve[0].scout=true
 g.think()
 assert.equal(g.raiders.length,1)
 g.t=61
 const stock=g.enemy.stock.slice(),ids=g.u.map(u=>u.id)
 g=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 g.think()
 const gun=g.raiders.find(u=>u.kind===kind)
 assert.equal(gun.cmd,'advance')
 assert.equal(gun.focus,fog?0:g.keep.id)
 assert.equal(g.raiders.length,3)
 assert(!g.raiders.some(u=>u.scout))
 assert.deepEqual(g.u.map(u=>u.id),ids)
 assert.deepEqual(g.enemy.stock,stock)
 assert.equal(g.wave,3)
 assert(!g.pending&&!g.end)
 // Defeating the escorts alone cannot pay out the wave.
 const gold=g.stock[0]
 for(const u of g.raiders)if(u!==gun)u.hp=0
 g.fight(.05)
 assert.equal(g.stock[0],gold)
 assert(g.raid&&!g.pending&&!g.end)
 gun.hp=0;g.fight(.05);g.fight(.05)
 assert.equal(g.stock[0],gold+35)
 assert(!g.raid&&g.pending&&!g.end)
}
console.log('Survival reinforcements, fog, reload and single payout passed on all seven engines')

// A treaty or an existing mixed force must never dispatch extra troops.
for(const mixed of [false,true]){
 const g=R.setupBattle({mode:2,map:0,lord:0,difficulty:2})
 g.unit(2,1630,1280,true).raid=true
 if(mixed)g.unit(0,1660,1280,true).raid=true
 else g.truce=125
 g.t=g.next=100;g.wave=3
 g.think()
 assert.equal(g.raiders.length,mixed?2:1)
 assert.equal(g.wave,3)
 assert(!g.challenge())
}
// 19a. Shortening a rest does not pay a reward, spawn units, advance a
// wave or change truce protection, even across a save boundary.
for(const treaty of [false,true]){
 let g=R.setupBattle({mode:1,mission:23,map:R.missions[23][4],lord:7,difficulty:0})
 assert(!g.challenge())
 g.t=230;g.wave=1;g.next=400
 const u=g.unit(0,1660,1280,true)
 u.raid=true
 assert(!g.challenge())
 u.hp=0;g.fight(.05)
 assert(g.pending&&!g.challenge())
 g.pending=false;g.boons.push(0)
 g=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 assert(g.canChallenge())
 if(treaty){
  assert(g.signTruce())
  assert(!g.challenge())
  g.endTruce()
  assert(!g.challenge())
  assert.equal(g.next,400)
 }else{
  const stock=g.stock.slice(),size=g.u.length
  assert(g.challenge())
  assert.equal(g.next,265)
  assert(!g.challenge())
  assert.deepEqual(g.stock,stock)
  assert.equal(g.u.length,size)
  assert.equal(g.wave,1)
  assert(!g.raid&&!g.pending)
 }
}
console.log('Mixed raids, treaty guards and optional M23 muster passed')
