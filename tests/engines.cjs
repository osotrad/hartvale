// C/16. Keep the roster and prices independent of the simulation tables.
// Resource order is gold, timber, stone, food, wheat, steel.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const prices=new Map([
 [2, [46,26,10,0,0,6]],
 [17,[42,35,0,4,0,2]],
 [18,[62,46,0,4,0,3]],
 [19,[85,52,0,4,0,7]],
 [20,[47,30,0,4,0,3]],
 [21,[28,33,0,4,0,0]],
 [22,[26,32,0,4,0,1]]
])
function battle(rivals=1){
 const g=R.setupBattle({mode:0,map:0,difficulty:2,lord:0,rivals})
 g.u=[]
 return g
}
for(const [kind,cost] of prices)for(const red of [false,true]){
 const g=battle(),h=g.side(red)
 g.add(8,1100,1200,red)
 h.stock.fill(150)
 for(const [i,n] of cost.entries())if(n){
  h.stock[i]=n-1
  const before=h.stock.slice()
  assert(!g.train(kind,red))
  assert.deepEqual(h.stock,before)
  assert.equal(h.queue.length,0)
  h.stock[i]=150
 }
 assert(g.train(kind,red))
 assert.deepEqual(h.stock.slice(0,6).map(x=>150-x),cost)
 assert.equal(g.trainingRate(kind,red),1)
 g.add(36,1100,1340,red)
 assert.equal(g.trainingRate(kind,red),2)
}
console.log('All seven siege prices, missing resources and workshops passed on both sides')

// A nearby unit competes with a gate within striking distance. Direct
// orders always win. No structure may be selected through fog.
for(const kind of [...prices.keys(),0,1])for(const red of [false,true])
 for(const cmd of ['guard','hold','advance','attack','move'])for(const visible of [false,true]){
  const g=battle()
  g.config.fog=true
  const gate=g.add(15,1320,1280,!red)
  gate.exposed=visible;gate.wait=10
  const enemy=g.unit(0,1260,1290,!red),u=g.unit(kind,1250,1280,red)
  u.exposed=enemy.exposed=true
  g.issue(u,{cmd,x:enemy.x,y:enemy.y,focus:cmd==='attack'?enemy.id:0})
  g.fight(.05)
  const breach=visible&&[2,17,19].includes(kind)&&cmd!=='attack'
  const target=cmd==='move'?null:breach?gate:enemy
  assert.equal(u.aim,target?.id||0,JSON.stringify({kind,red,cmd,visible}))
  assert.equal(gate.hp<gate.max,target===gate)
  assert.equal(enemy.hp<enemy.max,target===enemy)
 }
console.log('Automatic siege priorities, direct orders, march and fog passed')

// An engine cannot capture, add weight, deny a capture or win the grant
// by standing closer than the actual claimant.
for(const kind of prices.keys())for(const red of [false,true,2]){
 const g=battle(2),e=g.estates[0]
 const engine=g.unit(kind,e.x,e.y,red)
 for(let i=0;i<120;i++)g.capture(.05)
 assert.equal(e.meter,0,'solo engine '+kind)
 const claimant=g.unit(0,e.x+60,e.y,red?false:true)
 g.capture(.05)
 assert.equal(Math.sign(e.meter),red?1:-1)
 const step=Math.abs(e.meter)
 engine.x+=200
 g.capture(.05)
 assert.equal(Math.abs(e.meter),step*2)
 engine.x=e.x
 e.meter=0
 if(!red)engine.red=true
 claimant.red=red===2?true:2
 g.capture(.05)
 assert.equal(e.meter,-step)
 for(let i=0;i<120;i++)g.capture(.05)
 assert.equal(e.owner,-1)
 assert.equal(e.lord,claimant.red)
}
console.log('Siege engines do not capture, contest, accelerate or inherit estate credit')

// An advance may approach a building up to 30 paces beyond reach.
// It must not pass up an immediate shot to do so.
for(const kind of [2,17,19]){
 const g=battle(),range=R.types[kind][1]
 const u=g.unit(kind,1200,1280)
 const gate=g.add(15,1200+range+52,1280,true)
 gate.wait=10
 const enemy=g.unit(0,1210,1290,true)
 g.issue(u,{x:1800,y:1280,cmd:'advance'})
 g.fight(.05)
 assert.equal(u.aim,enemy.id)
 assert(enemy.hp<enemy.max)
 enemy.hp=0
 g.fight(.05)
 assert.equal(u.aim,gate.id)
 assert(u.walk)
}
// Retest the original C/16 wall. A saved direct order can still hit the
// archer for half damage, while automatic trebuchet fire damages the wall.
for(const direct of [false,true]){
 const g=battle(),wall=g.add(16,1320,1280,true)
 wall.a={x:1320,y:1180};wall.b={x:1320,y:1380}
 const archer=g.unit(1,1290,1280,true)
 g.issue(archer,{x:1290,y:1280,cmd:'move',post:wall.id})
 const engine=g.unit(19,1265,1280)
 if(direct)g.order([engine],archer,'attack',0,false,archer.id)
 const restored=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 restored.fight(.05)
 assert.equal(restored.u[0].hp,direct?58:70)
 assert.equal(restored.b.find(b=>b.id===wall.id).hp,direct?245:60)
}
// A rival needs actual scouts even if equipment was trained first.
{
 const g=battle()
 for(const k of [17,2,0,1])g.unit(k,g.foe.x-100,g.foe.y,true)
 g.scout=0;g.think()
 assert.deepEqual(g.u.filter(u=>u.scout).map(u=>u.kind),[0,1])
}
console.log('Advance range, saved fire orders and rival scouts passed')
