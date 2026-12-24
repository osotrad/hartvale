// 20c. Each producing bakery owns its cart, including after a partial
// final batch. Winter halves delivered food. Classic has no carts.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function pair(red,mode,flour,closed=false){
 if(mode==='classic')R.selectRegion()
 const g=mode==='classic'?new R.Realm(0):R.setupBattle({mode:0,map:0,lord:0,difficulty:2,rivals:2})
 if(mode==='winter')g.config.mission=11
 g.u=[];g.b=g.b.filter(b=>b.k===0||b.k===12);g.rev++
 const h=g.side(red),base=g.seat(red)
 const a=g.add(6,base.x+(red?-240:240),base.y,red)
 const b=g.add(6,base.x,base.y+190,red)
 a.off=closed;b.lv=2
 h.stock[6]=8;h.stock[3]=100;h.flour=flour
 g.harvest()
 return {g,h,a,b}
}
for(const red of [false,true,2])for(const mode of ['normal','winter','classic']){
 if(red===2&&mode==='classic')continue
 for(const flour of [0,1,4,5,6,9,12,15])for(const closed of [false,true]){
  const {g,h,a,b}=pair(red,mode,flour,closed)
  const used=Math.min(closed?8:12,flour)
  const output=Math.floor(used*4.5*(mode==='winter' ? .5 : 1))
  assert.equal(h.flour,flour-used)
  if(!red)assert.equal(g.baked||0,Math.floor(used*4.5))
  if(mode!=='classic'){
   const carts=(g.carts||[]).filter(c=>c.red===red)
   const first=closed?0:Math.floor(Math.min(4,used)*4.5*(mode==='winter' ? .5 : 1))
   assert.deepEqual(carts.map(c=>[c.source,c.amount]),[[a.id,first],[b.id,output-first]].filter(x=>x[1]>0))
   assert.equal(h.stock[3],96)
   for(let i=0;i<160;i++)R.advanceFreight(g,.05)
   assert.equal(g.carts?.length||0,0)
   assert.equal(h.freight?.delivered[3]||0,output)
  }
  assert.equal(h.stock[3],96+output)
 }
}
console.log('128 bakery cases passed for sources, delivery, partial batches, suspension and winter')

// A player with no idle workers can free a job manually and keep it
// suspended through starvation, delivery, saving and population recovery.
for(const classic of [false,true]){
 if(classic)R.selectRegion()
 let g=classic?new R.Realm(0):R.setupBattle({mode:0,map:0,lord:0,difficulty:2})
 g.u=[];g.b=g.b.filter(b=>b.k===0||b.k===12);g.rev++
 g.stock[6]=4;g.stock[3]=0
 const mill=g.add(2,900,1090)
 g.add(3,1100,1150)
 const orchard=g.add(14,980,1280)
 g.harvest()
 assert(!orchard.active)
 mill.off=true;g.staff()
 assert(orchard.active)
 g=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
 for(let i=0;i<6;i++){
  g.harvest()
  for(let j=0;j<120;j++)R.advanceFreight(g,.05)
  const saved=g.b.find(b=>b.id===mill.id)
  assert(saved.off&&!saved.active)
  assert(g.count(14))
 }
 assert(g.stock[6]>4&&g.stock[3]>0)
}
console.log('Suspended jobs stayed off through food recovery and reload')
