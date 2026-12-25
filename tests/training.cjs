// Audit 20c. Time actual recruitment in fixed steps, independently of the UI.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const schools=[
 [33,[9,10,11,13]],
 [34,[1,7,8]],
 [36,[2,17,18,19,20,21,22]]
]
function fixture(classic,red){
 R.selectRegion()
 const g=classic?new R.Realm():R.setupBattle({mode:0,map:0,difficulty:2,lord:0})
 g.u=[];g.b=g.b.filter(b=>b.k===0||b.k===12);g.rev++
 const h=g.side(red)
 h.stock.fill(1000);h.stock[6]=8
 const barracks=g.add(8,red?3400:1080,1280,red)
 g.staff()
 return {g,h,barracks}
}
function finish(g,h,kind,rate){
 assert.equal(h.queue[0].kind,kind)
 const ticks=Math.ceil(h.queue[0].left*20/rate-1e-9)
 const count=g.u.length
 let n=0
 while(g.u.length===count&&n<=ticks){g.produce(.05);n++}
 // Subtracting fractions of a second can leave a final residual tick.
 assert(n===ticks||n===ticks+1)
 assert.equal(g.u.length,count+1)
 assert.equal(g.u.pop().kind,kind)
}
let timed=0
for(const classic of [true,false])for(const red of [false,true]){
 const {g,h,barracks}=fixture(classic,red)
 function roster(kinds,bonus){
  for(let kind=0;kind<R.types.length;kind++){
   const rate=barracks.lv+(kinds.includes(kind)?bonus:0)
   assert.equal(g.trainingRate(kind,red),rate,R.troopNames[kind])
   h.stock.fill(1000);h.stock[6]=8
   assert(g.train(kind,red))
   assert.equal(h.queue[0].left,R.types[kind][8])
   finish(g,h,kind,rate)
   assert.equal(h.queue.length,0)
   timed++
  }
 }
 for(const level of [1,2,3]){
  if(level>1)assert(g.upgrade(barracks))
  assert.equal(g.slotsFor(red),6+10*level)
  roster([],0)
  for(const [k,kinds] of schools){
   const school=g.add(k,red?3200:1280,1280,red)
   for(const lv of [1,2,3]){
    if(lv>1)assert(g.upgrade(school))
    for(const off of [false,true]){
     school.off=off;g.staff()
     assert.equal(school.active,!off)
     assert.equal(g.slotsFor(red),6+10*level)
     roster(kinds,off?0:lv)
    }
   }
   g.b.pop();g.rev++
  }
 }
}
console.log(timed,'training times passed across all 23 units, both rulesets and both armies')

for(const classic of [true,false])for(const [k,kinds] of schools){
 const {g,barracks}=fixture(classic,false)
 const kind=kinds[0],school=g.add(k,1280,1280)
 g.staff()
 assert(g.train(kind)&&g.train(0))
 const q=g.queue[0],base=q.left
 function advance(n){for(let i=0;i<n;i++)g.produce(.05)}
 advance(10)
 assert(Math.abs(q.left-(base-1))<1e-9)
 school.off=true;g.staff();advance(10)
 assert(Math.abs(q.left-(base-1.5))<1e-9)
 school.off=false;g.stock[6]=2;g.staff()
 assert(!school.active&&barracks.active)
 assert.equal(g.trainingRate(kind),1)
 g.stock[6]=8;barracks.off=true;g.staff()
 assert(school.active)
 const stock=g.stock.slice()
 assert.equal(g.trainingRate(kind),0)
 assert(!g.train(kind))
 assert.deepEqual(g.stock,stock)
 advance(20)
 assert(Math.abs(q.left-(base-1.5))<1e-9)
 assert.equal(g.queue[1].left,R.types[0][8])
 barracks.off=false
 assert(g.upgrade(school))
 g.add(k,1380,1280);g.staff()
 assert.equal(g.trainingRate(kind),4)
 finish(g,g,kind,4)
 assert.equal(g.queue[0].left,R.types[0][8])
 finish(g,g,0,1)
 for(let i=0;i<8;i++)assert(g.train(kind))
 assert(!g.train(kind))
 assert.equal(g.msg,'Training queue full')
 for(let i=0;i<8;i++)g.unit(0,960,1180)
 finish(g,g,kind,4)
 g.unit(kind,960,1180)
 assert(!g.train(kind))
 assert.equal(g.msg,'Build or upgrade a barracks for more troops')
}
console.log('Training pauses, staffing, stacking, queue order and capacity passed')
