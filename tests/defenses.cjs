// 20b. Compare the actual training, damage, placement, vision and objective
// paths with the documented player rules, independently of the unit tables.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function battle(){
 const g=R.setupBattle({mode:0,map:0,difficulty:2,lord:0})
 g.u=[]
 g.stock.fill(200)
 return g
}
for(const red of [false,true])for(let kind=0;kind<R.types.length;kind++){
 const g=battle(),h=g.side(red)
 h.stock.fill(200);h.crafts={armor:1}
 g.add(8,1100,1280,red)
 assert(g.train(kind,red))
 for(let i=0;i<350&&h.queue.length;i++)g.produce(.05)
 const eligible=[0,3,4,5,6,12].includes(kind)
 assert.equal(!!g.u[0].armor,eligible,R.troopNames[kind])
 assert.equal(h.crafts.armor,eligible?0:1)
}
console.log('Armour allocation passed for all 23 kinds on both sides')

// Type, base range, sight, posts and friendly wall junction.
const cases=[
 [9,215,565,4,true],[15,150,415,4,true],[16,0,415,4,true],
 [29,265,565,4,false],[30,154,415,4,false],
 [41,290,415,0,false],[46,110,415,0,false]
]
for(const [k,base,sight,slots,junction] of cases){
 const g=battle(),b=g.add(k,1320,1280)
 if(k===16){b.a={x:1320,y:1190};b.b={x:1320,y:1370}}
 const endpoint={x:1320,y:1280},start={x:1190,y:1280}
 assert.equal(g.valid(16,endpoint,start),junction,'junction '+k)
 for(let level=1;level<=(k===16?1:3);level++){
  if(level>1)assert(g.upgrade(b))
  assert.equal(b.lv,level)
  assert.equal(R.progress(g,'tower3').v,k===9?level:0)
  const range=base?base+(level-1)*15:0
  const damage=base?14+(level-1)*6:0
  for(const armor of [false,true]){
   const u=g.unit(0,b.x+range+1,b.y,true)
   u.armor=armor;b.wait=0
   g.fight(.05)
   assert.equal(u.hp,u.max)
   u.x=b.x+(range?range-1:60)
   g.fight(.05)
   assert(Math.abs(u.max-u.hp-damage*(armor ? .8 : 1))<1e-8)
   g.u=[]
  }
  g.config.fog=true
  const scout=g.unit(0,b.x+sight+1,b.y,true)
  R.reveal(g);assert(!scout.exposed)
  scout.x-=2
  R.reveal(g);assert(scout.exposed)
  b.left=1
  R.reveal(g);assert(!scout.exposed)
  b.left=0;g.config.fog=false;g.u=[]
  // Assignment through the simulation must also reject illegal posts
  // in a restored order, even when the touch interface is bypassed.
  const units=[]
  for(let kind=0;kind<R.types.length;kind++){
   const u=g.unit(kind,b.x-(k===16?30:50),b.y)
   g.issue(u,{...u.home,cmd:'move',post:b.id})
   units.push(u)
  }
  for(const kind of [1,8]){
   const u=g.unit(kind,b.x-(k===16?30:50),b.y)
   g.issue(u,{...u.home,cmd:'move',post:b.id})
   units.push(u)
  }
  g.fight(.05)
  assert.deepEqual(units.filter(u=>u.garrison===b.id).map(u=>u.kind),slots?[1,7,8,1]:[])
  assert(units.every(u=>u.garrison||!u.post))
  g.u=[]
 }
 assert(!g.upgrade(b))
 const a=g.unit(1,b.x-(k===16?30:50),b.y)
 g.issue(a,{...a.home,cmd:'move',post:b.id})
 g.fight(.05)
 const enemy=g.unit(17,b.x-90,b.y,true)
 g.hit(enemy,b,b.hp,0,2)
 assert(!a.post&&!a.garrison)
 g.fight(.05)
 assert(!g.b.includes(b))
 assert.equal(R.progress(g,'tower3').v,0)
}
console.log('19 defense levels passed for range, vision, posts, damage, junctions and objective credit')
for(const [kind,damage] of [[0,12.8],[1,8.8],[8,26]]){
 const g=battle(),u=g.unit(0,1320,1280)
 u.armor=true
 g.unit(kind,1290,1280,true)
 g.fight(.05)
 assert(Math.abs(u.max-u.hp-damage)<1e-8)
}
console.log('Armoured infantry resisted swords and longbows while crossbows pierced armour')
