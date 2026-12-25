require('./steel.cjs')
require('./trade.cjs')
require('./bakeries.cjs')
require('./wealth.cjs')
require('./services.cjs')
require('./training.cjs')
require('./buildings.cjs')

const {Realm,nav,dist,cell,overWater,MW,MH,slots}=require('./realm.cjs')
const assert=require('node:assert/strict')
const run=require('./balance.cjs')
function pass(g,n,check=()=>{}){
 for(let i=0;i<n*20&&!g.end;i++){
  g.tick(.05);check(g)
  for(let s of [g.stock,g.enemy.stock])assert(s.every(v=>v>=0&&Number.isFinite(v)))
 }
}
let g=new Realm()
assert.deepEqual(g.stock,g.enemy.stock)
assert.equal(g.u.length,6);assert.equal(g.b.length,6)
assert.equal(g.keep.hp,g.foe.hp)
assert(MW*MH>7*1672*941)
const start=g.enemy.stock[1]
pass(g,5)
assert.equal(start-g.enemy.stock[1],22)
assert(!g.count(14,true));assert.equal(g.stock[1],start)
pass(g,68)
assert(g.count(8,true));assert(g.u.filter(u=>u.red).length>3)
let barracks=g.b.find(b=>b.k===8&&b.red)
barracks.hp=0
pass(g,1)
assert(!g.count(8,true))
let count=g.u.length
pass(g,7);assert.equal(g.u.length,count)
pass(g,45)
assert(g.count(8,true))
console.log('Equal start, paid AI growth, interrupted training and recovery passed')
for(let lane=0;lane<3;lane++){
 g=new Realm(3)
 let troops=g.soldiers,post=g.estates[lane]
 assert(!g.owns(post))
 g.order(troops,post,'move',1)
 pass(g,48,g=>{
  for(let u of g.u){
   assert(!overWater(u.x,u.y))
   assert(!nav(g,false)[cell(u.x,u.y)])
  }
 })
 assert.equal(post.owner,1);assert(g.owns(post))
 assert(g.valid(9,{x:post.x+(lane===1?-150:150),y:post.y}))
 assert(troops.every(u=>dist(u,post)<70))
}
console.log('All three estate routes, bridge navigation and build rights passed')
g=new Realm(3)
let us=g.soldiers,unit=us[0],stop={x:1300,y:1280},dest={x:1230,y:1450}
g.order([unit],stop);g.order([unit],dest,'move',1,true)
let sawStop=false
pass(g,18,()=>{if(dist(unit,stop)<12)sawStop=true})
assert(sawStop);assert(dist(unit,dest)<12);assert.equal(us[1].stride,0)
assert(slots(us,stop,0)[2].x!==slots(us,stop,1)[2].x)
console.log('Individual control, waypoint arrival and formation offsets passed')
g=new Realm(3)
assert(!g.build(1,g.keep))
assert(g.build(14,{x:538,y:1492}))
assert(!g.count(14));pass(g,7);assert(g.count(14))
assert(g.build(8,{x:1070,y:1340}))
pass(g,12);assert(g.train(0));pass(g,5);assert.equal(g.soldiers.length,4)
g.tax=2;g.ration=0;pass(g,140);assert.equal(g.stock[6],4)
g.tax=0;g.ration=2;pass(g,150);assert(g.loyalty>80&&g.stock[6]===14)
console.log('Construction timers, production, training and loyalty passed')
g=new Realm(0)
pass(g,143);assert(g.raid)
let h=Object.assign(new Realm(),JSON.parse(JSON.stringify(g)))
pass(g,22);pass(h,22);assert.deepEqual(h.u,g.u)
assert.deepEqual(g.enemy,h.enemy)
console.log('Save and restore while armies march passed')
g=run('idle');assert.equal(g.end,'Fallen')
g=run('defend');assert.equal(g.wave,4);assert.equal(g.end,'Victory')
console.log('Defense won at',Math.round(g.t),'s with',g.kills,'kills')
g=run('assault',1);assert.equal(g.end,'Victory');assert(g.foe.hp<=0)
console.log('Conquest won at',Math.round(g.t),'s')
