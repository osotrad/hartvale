// 20c. Exercise the whole construction menu, including the single-level wall.
// Focused suites cover training, healing, stores, siege, armour and food relief.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const options=Array.from({length:47},(_,i)=>i+1).filter(i=>i!==12&&i!==13)
const jobs=[0,0,2,2,1,1,1,1,2,1,2,1,0,0,1,1,0,1,1,1,1,1,2,1,1,1,1,0,2,2,1,1,2,1,1,2,2,1,2,1,2,3,1,1,1,1,1,2]
function village(classic){
 R.selectRegion()
 const g=classic?new R.Realm(3):R.setupBattle({mode:3,map:0,difficulty:2,lord:0})
 g.u=[];g.b=[g.keep];g.rev++;g.tasks=9
 g.stock.fill(1000);g.stock[6]=8
 return g
}
let levels=0
for(const classic of [true,false])for(const k of options){
 const g=village(classic),name=R.names[k]
 const before=g.stock.slice()
 assert(g.build(k,{x:1100,y:1280},k===16?{x:1100,y:1160}:null),name)
 const b=g.b.at(-1),max=b.max
 assert(b.paid.some(n=>n>0))
 assert.deepEqual(before.map((n,i)=>n-g.stock[i]),before.map((_,i)=>b.paid[i]||0))
 assert(!b.active&&!g.upgrade(b))
 for(let i=0;i<205&&b.left;i++)g.produce(.05)
 const last=k===16?1:3
 for(let lv=1;lv<=last;lv++){
  if(lv>1){
   const paid=g.stock.slice()
   assert(g.upgrade(b))
   assert.deepEqual(paid.map((n,i)=>n-g.stock[i]),[25,22,14,0,0,0,0,8].map(n=>n*(lv-1)))
  }
  assert.deepEqual([b.lv,b.max,b.hp],[lv,max+120*(lv-1),max+120*(lv-1)])
  assert.deepEqual([g.count(k),g.busy],[lv,jobs[k]],name)
  if(jobs[k]){
   b.off=true;g.staff()
   assert.deepEqual([g.count(k),g.busy],[0,0],name)
   b.off=false;g.stock[6]=jobs[k]-1;g.staff()
   assert(!b.active,name)
   g.stock[6]=8;g.staff()
   assert(b.active,name)
  }
  if(k===1)assert.equal(g.capacity,8+6*lv)
  if(k===41)assert.equal(g.limit,6+8*lv)
  levels++
 }
 const stock=g.stock.slice()
 assert(!g.upgrade(b))
 assert.deepEqual(g.stock,stock)
}
console.log(levels,'paid building levels across 45 options, Classic and scenario passed')

// Isolate one harvest with sufficient inputs. Account for hall timber, taxes,
// rations and loyalty separately. Let actual carts finish before measuring.
const outputs={
 2:n=>({timber:6*n}),3:n=>({stone:4*n}),4:n=>({wheat:4*n}),
 5:n=>({wheat:-4*n,flour:4*n}),6:n=>({flour:-4*n,food:18*n}),
 7:n=>({gold:4*n}),10:n=>({timber:-2*n,steel:2*n}),
 11:n=>({honour:n,loyalty:12*n}),14:n=>({food:6*n}),
 17:n=>({animals:n}),18:n=>({animals:-n,food:14*n}),
 19:n=>({hops:n}),20:n=>({hops:-n,ale:n}),21:n=>({ale:-n,gold:7*n,loyalty:9*n}),
 22:n=>({timber:-6,steel:6+4*n}),23:n=>({timber:-2*n,bows:n}),
 24:n=>({steel:-n,armor:n}),25:n=>({timber:3*n}),26:n=>({food:Math.min(3,2*n)}),
 27:n=>({loyalty:3*n}),31:n=>({food:4*n,honour:n}),
 35:n=>({timber:-n,steel:3*n}),38:n=>({gold:12+5*n}),39:n=>({honour:2*n}),
 40:n=>({gold:-2*n,loyalty:14*n}),42:n=>({wool:n}),
 43:n=>({wool:-n,cloth:n}),44:n=>({cloth:-n,gold:14*n,honour:n})
}
function measure(g){
 const [gold,timber,stone,food,wheat,steel,,honour]=g.stock
 const {animals,hops,ale,bows,armor,wool,cloth}=g.crafts
 return {gold,timber,stone,food,wheat,steel,honour,flour:g.flour,animals,hops,ale,bows,armor,wool,cloth}
}
let cases=0
for(const classic of [true,false])for(const [key,expected] of Object.entries(outputs)){
 const k=Number(key)
 for(const lv of [1,2,3])for(const off of jobs[k]?[false,true]:[false]){
  const g=village(classic),b=g.add(k,1100,1280)
  b.lv=lv;b.off=off
  const partner={22:10,35:22,38:7}[k]
  if(partner)g.add(partner,1000,1050).lv=3
  g.flour=20;g.crafts={animals:4,hops:4,ale:4,bows:0,armor:0,wool:4,cloth:4}
  const effect=expected(off?0:lv)
  // Start one point below the expected loyalty target to avoid its +5 cap.
  g.tax=2
  const target=54+(effect.loyalty||0)
  g.loyalty=target-1
  const before=measure(g)
  const passive={gold:4,timber:2,food:-4,honour:g.loyalty>=85?1:0}
  g.harvest()
  for(let i=0;i<250&&g.carts?.length;i++)R.advanceFreight(g,.05)
  assert(!g.carts?.length)
  assert.equal(g.loyalty,target,R.names[k])
  for(const [field,value] of Object.entries(measure(g))){
   assert.equal(value-before[field],(effect[field]||0)+(passive[field]||0),R.names[k]+' '+field+' L'+lv+' off='+off)
  }
  cases++
 }
}
console.log(cases,'harvest checks passed including input consumption, passive income and morale')

for(const classic of [true,false])for(const lv of [0,1,2,3,4]){
 for(const k of [32,46]){
  const g=village(classic)
  g.stock[6]=200
  if(lv)g.add(k,1040,1280).lv=Math.min(lv,3)
  if(lv===4)g.add(k,1170,1280)
  g.harvest()
  assert.equal(g.crafts.crime,classic?0:Math.max(0,10-lv*(k===32?3:1)))
 }
 const g=village(classic),source=g.add(2,1260,1280)
 if(lv)g.add(37,950,1040).lv=Math.min(lv,3)
 if(lv===4)g.add(37,1080,1040)
 g.staff()
 const timber=g.stock[1]
 R.ship(g,source,1,6)
 if(classic){assert.equal(g.stock[1],timber+6);continue}
 const cart=g.carts[0],start={...cart}
 R.advanceFreight(g,.05)
 assert(Math.abs(R.dist(cart,start)-105*.05*(1+Math.min(3,lv)*.25))<1e-8)
}
console.log('Court and guard tax protection, caravan speed cap and Classic exceptions passed')
