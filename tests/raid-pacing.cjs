const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const reload=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
const mission=n=>R.setupBattle({mode:1,mission:n,map:R.missions[n][4],lord:0,difficulty:0})
const targets={3:1,4:2,14:2,19:3,23:5}
for(let n=1;n<=24;n++){
 let g=mission(n)
 const scheduled=g.next
 if(!targets[n]){
  g.t=120
  assert(!g.challenge())
  continue
 }
 assert.equal(g.challengeTime,120)
 g.t=119.95
 assert(!g.challenge())
 assert.equal(g.next,scheduled)
 g.t=120
 assert(g.signTruce())
 assert(!g.challenge())
 g=reload(g);g.endTruce()
 assert(!g.challenge())
 assert.equal(g.next,scheduled)

 g=mission(n);g.t=120
 for(let wave=0;wave<targets[n];wave++){
  const stock=g.stock.slice(),units=g.u.length
  assert(g.challenge())
  assert.equal(g.next,g.t+(wave?35:0))
  assert.equal(g.wave,wave)
  assert.equal(g.u.length,units)
  assert.deepEqual(g.stock,stock)
  g=reload(g)
  assert(!g.challenge())
  g.next+=12 // A delayed AI attempt must not reopen the same request.
  assert(!g.challenge())
  g.wave++;g.t+=50;g.next=g.t+120
  const raider=g.unit(0,1660,1280,true)
  raider.raid=true
  assert(!g.challenge())
  raider.hp=0;g.fight(.05)
  assert.equal(g.regroupBy,g.t+35)
  if(g.pending){assert(!g.challenge());g.pending=false;g.boons.push(0)}
 }
 assert(!g.challenge())
}
{
 const g=mission(4)
 g.wave=1;g.t=200;g.next=350
 assert(!g.challenge()) // no regroup deadline in a legacy save
 g.regroupBy=235;g.next=229
 assert(!g.challenge())
 g.next=350;g.end='Fallen'
 assert(!g.challenge())
 g.end='';g.foe.hp=0
 assert(!g.challenge())
}
function survival(){
 const g=R.setupBattle({mode:2,map:0,difficulty:2,lord:0})
 g.wave=12
 g.enemy.stock=[1000,52,42,60,0,0,12,8]
 g.add(8,3100,1000,true);g.add(8,3200,1000,true)
 g.staff()
 return g
}
for(const change of [
 g=>g.wave--,g=>g.config.mode=0,g=>g.config.mission=3,g=>g.config=null,
 g=>g.truce=30,g=>g.pending=true,g=>g.enemy.relief={until:90},
 g=>g.u.find(u=>u.red).raid=true,g=>g.end='Fallen',g=>g.add(8,3400,1400,true),
 ...[0,1,2,3,7].map(i=>g=>g.enemy.stock[i]--)
]){
 const g=survival()
 change(g)
 const before=JSON.stringify(g)
 assert(!g.expandSurvivalArmy())
 assert.equal(JSON.stringify(g),before)
}
{
 let g=survival()
 const player=g.stock.slice(),units=g.u.length
 assert(g.expandSurvivalArmy())
 assert.deepEqual(g.enemy.stock,[975,30,28,60,0,0,12,0])
 assert.deepEqual(g.stock,player)
 assert.equal(g.u.length,units)
 assert.equal(g.slotsFor(true),36)
 g=reload(g)
 // Losing the second barracks cannot reset the one-upgrade budget.
 g.b=g.b.filter(b=>!(b.red&&b.k===8&&b.lv===2))
 g.add(8,3100,1000,true)
 g.enemy.stock=[2000,150,150,100,0,0,12,50]
 g.staff()
 assert.equal(g.count(8,true),2)
 assert(!g.expandSurvivalArmy())
}
console.log('E5 defensive mission requests and one paid Survival expansion passed')

// R3-BAL-01. A late replacement gets workers before duplicate markets.
// Food recovery and the player's build order keep their existing rules.
{
 const g=survival(),h=g.enemy
 g.b=g.b.filter(b=>!b.red||b.k===12)
 const [market,extra,farm,fort]=[7,7,14,8].map((k,i)=>g.add(k,3100+i*145,1100,true))
 h.stock[6]=4
 const order=g.b.map(b=>b.id)
 g.wave=11;g.staff()
 assert(extra.active&&!fort.active)
 g.wave=12;g.staff()
 assert(market.active&&!extra.active&&farm.active&&fort.active)
 assert.deepEqual(g.b.map(b=>b.id),order)
 h.relief={};g.staff()
 assert(extra.active&&!fort.active)
 delete h.relief
 fort.off=true;g.staff()
 assert(!fort.active&&extra.active)
}
{
 const g=survival(),h=g.enemy
 g.add(7,3150,1500,true)
 h.stock=[1200,0,0,160,0,0,12,0]
 g.staff()
 g.think()
 // Normal purchases and training can still debit a rich treasury.
 assert.equal(h.tax,0)
 assert(h.stock[0]<1200)
 assert(h.stock[3]>=156)
 h.stock[0]=200
 g.think()
 assert.equal(h.tax,1)
 assert(h.stock[3]<=150)
}
console.log('Survival staffing, reserve, tax and normal trading passed')
