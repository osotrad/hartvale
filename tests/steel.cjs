// Audit 14. Start without a sawmill or estates. The only passive income
// here is the two timber the hall supplies on every harvest.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function household(kinds,level=1,red=false,scenario=true,timber=0){
 if(!scenario)R.selectRegion()
 const g=scenario?R.setupBattle({mode:0,map:0,lord:0,difficulty:2,rivals:red===2?2:1}):new R.Realm(0)
 g.u=[];g.b=g.b.filter(b=>b.k===0||b.k===12)
 const h=g.side(red)
 h.stock=[0,timber,0,999,0,0,8,0]
 const buildings=kinds.map((k,i)=>g.add(k,1040+i*120,1280,red))
 for(const b of buildings)b.lv=level
 return {g,h,buildings}
}
{
 const {g,h}=household([10,22,23])
 g.harvest()
 assert.equal(h.crafts.bows,1)
 assert.equal(h.stock[1],0)
 assert.equal(h.stock[5],0,'The fletcher used both timber. No smithy batch was paid for.')
}
for(const red of [false,true,2]){
 const {g,h,buildings:[smithy,mine]}=household([10,22],3,red)
 g.harvest()
 assert.equal(h.stock[5],6,'only one of three levels has fuel')
 h.stock[1]=4;mine.lv=1;g.harvest()
 assert.equal(h.stock[5],16,'one boosted and two ordinary batches')
 mine.off=true;g.harvest()
 assert.equal(h.stock[5],18)
 mine.off=false;smithy.left=1;g.harvest()
 assert.equal(h.stock[5],18)
 smithy.left=0;h.stock[6]=2;g.harvest()
 assert.equal(h.stock[5],22,'unstaffed mine grants no bonus')
}
// Pay for one forge batch before checking the smithy's remaining fuel.
// A stocked armourer may use mine steel this turn, as in existing saves.
for(const [kinds,wood,steel,armor] of [
 [[10,22,35],0,3,0],[[10,22,35],1,9,0],[[10,22,24],0,5,1],
 [[10,24],0,2,0],[[10,22,23,24],0,0,0],[[10,22,23,25],0,6,0]
]){
 const {g,h}=household(kinds,1,false,true,wood)
 g.harvest()
 assert.deepEqual([h.stock[5],h.crafts.armor],[steel,armor])
}
const layouts=[[],[10],[22],[35],[10,22],[22,35],[10,22,35],[10,22,23]]
let verified=0
for(const kinds of layouts)for(const lv of [1,2,3])for(const wood of [0,1,2,6])
 for(const turns of [1,10])for(const red of [false,true])for(const scenario of [false,true]){
  const {g,h,buildings}=household(kinds,lv,red,scenario,wood)
  for(let i=0;i<turns;i++){
   const fuel=h.stock[1]+2,prev=h.stock[5],bows=h.crafts?.bows||0
   g.harvest()
   assert(buildings.every(b=>b.active))
   const bowCost=2*(h.crafts.bows-bows)
   const forge=kinds.includes(35)&&kinds.includes(22)?Math.min(lv,fuel-bowCost):0
   const spent=fuel-bowCost-forge-h.stock[1]
   assert.equal(spent%2,0)
   const batches=spent/2
   assert.equal(batches,kinds.includes(10)?Math.min(lv,Math.floor((fuel-bowCost-forge)/2)):0)
   assert.equal(h.stock[5]-prev,forge*3+batches*(kinds.includes(22)?6:2))
   assert(h.stock[1]>=0)
  }
  verified++
 }
assert.equal(verified,768)
console.log(verified,'steel cases passed, including fuel competition, classic and skirmish rules')
