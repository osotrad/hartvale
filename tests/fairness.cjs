const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const match=(rivals=3,extra={})=>R.setupBattle({mode:0,map:0,rivals,difficulty:2,lord:1,...extra})
const copy=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
function place(u,p,offset=0){u.x=p.x+offset;u.y=p.y}
for(let n=1;n<=3;n++){
 for(let i=0;i<3;i++){
  const g=match(n),ids=g.factions().filter(Boolean),owner=ids.at(-1),e=g.estates[i]
  place(g.u.find(u=>u.red===owner),e)
  g.capture(8)
  assert.equal(g.estateLord(e),owner)
  const other=copy(g)
  other.estates[i].owner=0
  g.harvest();other.harvest()
  const resource=[1,0,3][i],yieldSize=i===1?4:7
  for(const id of ids)assert.equal(g.side(id).stock[resource]-other.side(id).stock[resource],id===owner?yieldSize:0)
  if(n>1){
   g.seat(owner).hp=0
   assert.equal(g.estateLord(e),true)
   delete e.lord
   assert.equal(g.estateLord(e),true)
  }
 }
}
{
 const g=match()
 g.u.find(u=>u.red===2).raid=true
 g.next=0;g.think()
 assert(g.raiding(true)&&g.raiding(2))
 const restored=copy(g),before=g.stock[7]
 for(const u of restored.u)if(u.red===true&&u.raid)u.hp=0
 restored.fight(.05)
 assert(restored.raid&&!restored.raiding(true))
 assert.equal(restored.stock[7],before+12)
 restored.fight(.05)
 assert.equal(restored.stock[7],before+12)
 for(const u of restored.raiders)u.hp=0
 restored.fight(.05)
 assert.equal(restored.stock[7],before+24)
 assert.equal(restored.repelled,2)
}
{
 const g=match()
 assert(g.canTruce())
 place(g.soldiers[0],g.seat(3));assert(!g.canTruce())
 place(g.soldiers[0],g.keep);place(g.u.find(u=>u.red===2),g.keep)
 assert(!g.canTruce())
 for(const e of g.estates){e.owner=1;e.meter=1}
 const p=g.estates[0];place(g.u.find(u=>u.red===true),p)
 g.truce=60;g.domination=7
 g.capture(12);R.checkBattle(g,12)
 assert.equal(p.meter,1);assert.equal(g.domination,7)
 g.truce=0;g.capture(12);assert.equal(p.owner,-1)
 const escort=match(1,{mission:8,mode:1})
 escort.add(7,600,1120)
 const enemy=escort.u.find(u=>u.red)
 place(enemy,escort.wagon)
 escort.truce=60;R.checkBattle(escort,2)
 assert.equal(escort.wagon.hp,160)
 escort.truce=0;place(enemy,escort.wagon);R.checkBattle(escort,2)
 assert.equal(escort.wagon.hp,146)
}
{
 const g=match(3,{fog:true})
 const tower=g.add(9,1800,800),enemy=g.u.find(u=>u.red)
 place(enemy,tower,510)
 tower.left=8;R.reveal(g);assert(!enemy.exposed&&!enemy.discovered)
 tower.left=0;R.reveal(g);assert(enemy.exposed&&enemy.discovered)
 place(enemy,g.foe);R.reveal(g);assert(!enemy.exposed&&enemy.discovered)
 g.next=0;g.think()
 assert(g.raid&&!g.report.some(r=>r.text.includes('troops via')))
}
{
 const g=match(),mill=g.b.find(b=>!b.red&&b.k===2),raider=g.u.find(u=>u.red===3)
 const wood=g.side(3).stock[1]
 R.ship(g,mill,1,6)
 const cart=g.carts[0]
 cart.stuck=true;cart.route=[]
 place(raider,cart)
 const guard=g.soldiers[0]
 place(guard,cart);guard.supplyPost=mill.id
 R.advanceFreight(g,.05);assert.equal(g.carts.length,1)
 guard.supplyPost=0;g.truce=3;R.advanceFreight(g,.05)
 assert.equal(g.carts.length,1)
 const restored=copy(g)
 restored.truce=0
 R.advanceFreight(restored,.05);R.advanceFreight(restored,.05)
 assert.equal(restored.carts.length,0)
 assert.equal(restored.side(3).stock[1],wood+6)
 assert.equal(restored.freight.lost[1],6)
}
console.log('Single estate payouts, overlapping raids, peace, fog and blocked cargo passed')
