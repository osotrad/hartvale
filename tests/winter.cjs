// Audit 20d. Isolate deliveries and then measure ordinary campaign play.
const R=require('./realm.cjs')
const assert=require('node:assert/strict')
const campaign=require('./story.cjs')
const start=(mission,difficulty=2)=>R.setupBattle({mission,difficulty,map:R.missions[mission][4],mode:1,lord:3,choices:{9:0},perks:[0,1,2]})
function delivered(n,k,level){
 const g=start(n)
 g.u=[];g.b=[g.keep];g.rev++;g.tasks=9
 g.stock[6]=8;g.stock[3]=100;g.flour=12
 g.crafts={animals:3,ale:0,armor:0,hops:0,bows:0}
 g.add(k,1100,1280).lv=level
 g.harvest()
 for(let i=0;i<250;i++)R.advanceFreight(g,.05)
 return g.stock[3]-96 // Eight residents consumed four food.
}
for(const [k,normal,winter] of [[14,6,3],[6,18,9],[31,4,4],[18,14,14]]){
 for(const level of [1,2,3]){
  assert.equal(delivered(12,k,level),normal*level)
  assert.equal(delivered(11,k,level),winter*level)
 }
}
const g=start(11)
for(const [t,food,done] of [[179,120,false],[180,119,false],[180,120,true],[198,121,true]]){
 g.t=t;g.stock[3]=food
 assert.equal(R.progress(g,'winter').done,done)
}
for(let difficulty=0;difficulty<5;difficulty++){
 const idle=start(12,difficulty)
 for(let i=0;i<3600&&!idle.end;i++)idle.tick(.05)
 assert(!R.progress(idle,'peace').done)
 let active
 assert(campaign(12,{difficulty,observe:s=>{active=s}}))
 assert(R.progress(active,'peace').done)
 console.log('M12',difficulty,'idle seconds/loyalty/people',Math.round(idle.t),idle.loyalty,idle.stock[6],
  'active',Math.round(active.t),active.loyalty,active.stock[6])
}
const town=start(13)
town.stock[6]=26
town.add(27,900,1010).lv=3
const hut=town.add(28,1010,1010)
const ready=()=>{town.staff();return R.progress(town,'water').done}
assert(!ready())
town.add(27,1120,1010)
assert(ready())
hut.off=true;assert(!ready())
hut.off=false;town.stock[6]=25;assert(!ready())
console.log('Winter yields, thaw, revolt and separate wells passed')
