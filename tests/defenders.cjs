// Campaign assault defense. Keep the normal army budget, scouting, fog,
// recovery, treaty and save rules in the fixture.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const mission=(n,difficulty=4)=>R.setupBattle({mode:1,map:R.missions[n][4],mission:n,lord:0,difficulty})
const reload=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
function muster(n,difficulty=4){
 const g=mission(n,difficulty)
 g.t=g.next=100;g.scout=300
 g.enemy.stock.fill(0,0,6)
 while(g.u.filter(u=>u.red===true).length<10)g.unit(0,g.foe.x-45,g.foe.y,true)
 return g
}
for(const n of [5,10,15,18,24]){
 for(let tier=0;tier<5;tier++){
  const g=muster(n,tier)
  const size=g.u.length
  g.think()
  assert.equal(g.raiders.length,[10,10,10,7,5][tier])
  assert.equal(g.u.length,size)
  assert.equal(g.wave,1)
 }
 // The defense order survives the AI turn, even if the raid was due.
 let g=muster(n)
 const u=g.soldiers[0]
 Object.assign(u,{x:g.foe.x-540,y:g.foe.y})
 g.think()
 assert(!g.raid&&!g.wave)
 assert(g.u.filter(v=>v.red===true).every(v=>v.cmd==='advance'&&v.home.x===u.x))
 g=reload(g)
 g.config.fog=true
 g.soldiers[0].exposed=false
 g.think()
 assert.equal(g.raiders.length,5)
 // Newly dispatched scouts and soldiers protecting freight are distinct
 // from the five available defenders on Brutal.
 g=muster(n)
 g.scout=g.t
 g.u.find(v=>v.red===true).escortUntil=g.t+20
 g.think()
 assert.equal(g.u.filter(v=>v.scout).length,2)
 assert.equal(g.raiders.length,2)
 assert(g.raiders.every(v=>!v.scout&&!v.escortUntil))
 g=muster(n)
 g.truce=g.t+30
 g.think()
 assert(!g.raid&&!g.wave)
}
for(const n of [10,18,24])for(const d of [0,1,2]){
 const g=mission(n,d)
 g.add(8,g.foe.x-180,g.foe.y,true).lv=3
 g.add(8,1120,1210).lv=3
 const limit=d===0?8:d===1?12:n===10?26:30
 assert.equal(g.slotsFor(true),limit)
 assert.equal(g.limit,36)
 // Paid queues and armies above the new ceiling survive legacy loads.
 while(g.u.filter(u=>u.red).length<=limit)g.unit(0,g.foe.x,g.foe.y,true)
 g.enemy.queue.push({kind:0,left:.01})
 const old=reload(g),before=old.u.length
 assert(!old.train(0,true))
 old.produce(.05)
 assert.equal(old.u.length,before+1)
 assert.equal(old.enemy.queue.length,0)
}
const defense=muster(3)
defense.think()
assert.equal(defense.raiders.length,10)
console.log('Campaign guard orders, scouting, reserves, fog and paid queues passed')
