// Audit 20c. Hold terrain and staffing fixed while paying for each upgrade.
const R=require('./realm.cjs'),assert=require('node:assert/strict')
function setup(classic,k,lv,off){
 R.selectRegion()
 const g=classic?new R.Realm(3):R.setupBattle({mode:3,map:0,difficulty:2,lord:0})
 g.u=[];g.b=g.b.filter(b=>b.k===0);g.rev++;g.stock.fill(500);g.stock[6]=8;g.tasks=9
 const b=g.add(k,1000,1280)
 const max=b.max
 while(b.lv<lv){
  const before=g.stock.slice(),step=b.lv
  assert(g.upgrade(b))
  assert.deepEqual([0,1,2,7].map(i=>before[i]-g.stock[i]),[25,22,14,8].map(x=>x*step))
 }
 b.off=off;g.staff()
 assert.equal(b.active,!off)
 assert.equal(b.max-max,(lv-1)*120)
 return {g,b}
}
for(const classic of [false,true])for(const k of [28,47])for(const off of [false,true]){
 const radius=k===28?230:420
 for(const lv of [1,2,3]){
  const {g,b}=setup(classic,k,lv,off)
  const pair=[radius-1,radius].map((d,i)=>g.unit(0,b.x+(i?-d:d),b.y))
  for(const u of pair){u.hp=10;g.issue(u,{...u.home,cmd:'hold'})}
  for(let n=0;n<20;n++)g.tick(.05)
  assert.deepEqual(pair.map(u=>u.hp-10),[off?0:6,0])
 }
}
for(const classic of [false,true])for(const cargo of [1,2,3]){
 const ticks=[]
 for(const off of [false,true]){
  const result=[]
  for(const lv of [1,2,3]){
   const {g}=setup(classic,45,lv,off)
   const source=g.add([0,2,3,14][cargo],1240,1280)
   g.staff()
   const before=g.stock[cargo]
   R.ship(g,source,cargo,6)
   let n=0
   while(n<300&&g.carts?.length){R.advanceFreight(g,.05);n++}
   assert.equal(g.stock[cargo],before+6)
   const end=classic?null:R.supplyLines(g)[0].end
   result.push([n,end?.x,end?.y])
  }
  assert.deepEqual(result[0],result[1])
  assert.deepEqual(result[0],result[2])
  ticks.push(result[0][0])
 }
 if(classic)assert.deepEqual(ticks,[0,0])
 else assert(ticks[0]>0&&ticks[0]<ticks[1])
}
R.selectRegion()
console.log('24 healing and 36 warehouse cases passed, including upgrade costs, suspension and Classic')
