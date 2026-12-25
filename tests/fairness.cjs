const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const match=(rivals=3,extra={})=>R.setupBattle({mode:0,map:0,rivals,difficulty:2,lord:1,...extra})
const copy=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
function place(u,p,offset=0){u.x=p.x+offset;u.y=p.y}
// Both sides can have queued orders before peace. A mid-march save must
// preserve those orders without exposing any of the four halls.
for(const cancel of [false,true]){
 let g=match()
 const units=[...g.soldiers,...[true,2,3].map(id=>g.u.find(u=>u.red===id))]
 const pairs=units.map((u,i)=>{
  const hall=i<3?g.seat([true,2,3][i]):g.keep
  place(u,hall,u.red?790+i*12:-790)
  g.issue(u,{x:hall.x+(u.red?120:-120),y:hall.y,cmd:'advance',focus:hall.id})
  g.issue(u,{x:1800,y:1280,cmd:'move'},true)
  return [u.id,hall.id]
 })
 g.next=g.side(2).next=g.side(3).next=0
 const balances=()=>g.factions().map(id=>g.side(id).stock[0])
 const before=balances()
 assert(g.signTruce());assert(!g.signTruce())
 assert.deepEqual(balances().map((v,i)=>v-before[i]),[-75,75,0,0])
 const duration=cancel?15:60
 for(let n=0;n<duration*20;n++){
  if(n===150)g=copy(g)
  g.tick(.05)
  for(const [id,base] of pairs){
   const u=g.u.find(v=>v.id===id),hall=g.b.find(v=>v.id===base)
   assert(R.dist(u,hall)>=670,'troop crossed protected boundary')
   assert.equal(u.jobs.length,1)
   assert.equal(hall.hp,hall.max)
  }
 }
 if(cancel)g.endTruce()
 for(let n=0;n<90;n++)g.tick(.05)
 assert(!g.raid)
 assert(g.next>=65&&g.side(2).next>=65&&g.side(3).next>=65)
 assert(pairs.some(([id,base])=>R.dist(g.u.find(v=>v.id===id),g.b.find(v=>v.id===base))<670))
}
{
 const g=match()
 g.stock[0]=74
 assert(!g.signTruce());assert.equal(g.stock[0],74)
 g.stock[0]=100;g.seat(true).hp=0
 const gold=g.side(2).stock[0]
 assert(g.signTruce());assert.equal(g.side(2).stock[0],gold+75)
}
{
 // Migrate an old active truce with a unit at an enemy gate.
 const g=match()
 g.truce=60;g.side(3).next=2
 const soldier=g.soldiers[0]
 place(soldier,g.seat(2),-120)
 g.restoreTruce()
 assert(R.dist(soldier,g.seat(2))>=670)
 assert.equal(soldier.cmd,'guard')
 assert.equal(g.side(3).next,65)
 const restored=copy(g)
 restored.restoreTruce()
 assert.equal(JSON.stringify(restored),JSON.stringify(g))
}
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
   assert.equal(g.estateClaimant(e),true)
   assert.equal(e.lord,owner,'reading an estate for display must not change the save')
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
 const escort=match(1,{mission:8,mode:1,map:R.missions[8][4]})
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
// Lose sight on either side while attacking. Do not follow a hidden unit
// through a cached path, a queued attack or a retaliation order.
for(const red of [false,true,3]){
 const g=match(3,{fog:true})
 const u=g.u.find(u=>u.red===red),v=g.u.find(u=>u.red===!red)
 const sign=red?-1:1,x=red?g.seat(red).x:760,y=red?g.seat(red).y:1280
 Object.assign(v,{x:x+sign*360,y})
 R.reveal(g);assert(v.exposed)
 const attack={x:v.x,y:v.y,cmd:'attack',focus:v.id}
 g.issue(u,attack)
 g.fight(.05)
 assert.equal(u.aim,v.id)
 g.issue(u,{...attack},true);g.issue(u,{x,y,cmd:'move'},true)
 v.x=x+sign*420
 R.reveal(g);assert(v.exposed)
 u.retaliate=v.id;u.alertUntil=g.t+5
 u.plan={goal:1};u.path=[{x:1234,y:567}]
 v.x=x+sign*1400
 R.reveal(g);assert(!v.exposed)
 assert(!u.focus&&!u.aim&&!u.retaliate&&!u.plan&&!u.path.length)
 assert.equal(u.cmd,'advance')
 assert.equal(u.home.x,x+sign*420)
 assert(!u.jobs[0].focus&&u.jobs[0].cmd==='advance')
 assert.equal(u.jobs[1].cmd,'move')
 const resumed=copy(g)
 for(const r of [g,resumed]){
  const hunter=r.u.find(o=>o.id===u.id),prey=r.u.find(o=>o.id===v.id)
  r.fight(.05)
  assert(!hunter.aim&&!hunter.focus)
  assert.notEqual(hunter.path.at(-1)?.x,prey.x)
  Object.assign(prey,{x:hunter.x+sign*36,y:hunter.y})
  R.reveal(r);hunter.scan=0;r.fight(.05)
  assert.equal(hunter.aim,prey.id,'reacquire in sight')
 }
}
{
 const g=match(1,{fog:true}),enemy=g.u.find(u=>u.red)
 enemy.raid=true
 assert(g.raid&&!g.spottedRaid)
 g.fx=[]
 g.effect('dust',g.foe,.6)
 assert(!g.fx.length)
 place(enemy,g.keep,210);R.reveal(g)
 assert(g.spottedRaid)
 place(enemy,g.foe);R.reveal(g)
 assert(!g.spottedRaid)
 g.config.fog=false
 assert(g.spottedRaid)
}
console.log('Lost sight, queued orders, retaliation, reacquisition and hidden raid cues passed')
