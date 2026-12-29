// Audit 14. Run 10 harvests with a staffed level-one market. Pay actual
// building and upgrade costs before measuring recurring gold separately.
// Pre-buy all production inputs. Sell the hall's 20 timber in every case.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const sites=[[720,1070],[1000,1280],[1060,1080],[980,1510]]
function fixture(kinds,level){
 const g=R.setupBattle({mode:0,map:0,lord:0,difficulty:2})
 g.b=g.b.filter(b=>b.k===0||b.k===12);g.u=[];g.rev++
 g.tasks=9
 g.stock=[1200,1200,1200,300,0,0,8,500]
 const before=g.stock.slice()
 for(const [i,k] of [7,...kinds].entries()){
  const [x,y]=sites[i]
  assert(g.build(k,{x,y}))
 }
 for(let i=0;i<125;i++)g.produce(.05)
 for(const b of g.b.filter(b=>kinds.includes(b.k))){
  while(b.lv<level)assert(g.upgrade(b))
 }
 const capital=[0,1,2,7].map(i=>before[i]-g.stock[i])
 g.stock=[1000,0,0,300,0,0,g.capacity,0]
 g.staff()
 assert(g.b.every(b=>b.active))
 return {g,capital}
}
function cycle(kinds,level,input,units){
 const {g,capital}=fixture(kinds,level)
 return {capital,...minute(g,kinds,level,input,units)}
}
function minute(g,kinds,level,input,units){
 const s=g.stock,staff=g.busy,opening=s[0]
 const delivered=g.freight?.delivered.slice()||[0,0,0,0]
 for(let i=0;i<units*level;i++)assert(g.trade(input,true))
 const bought=opening-s[0]
 let eaten=0
 for(let i=0;i<10;i++){
  eaten+=Math.ceil(s[6]*.48)
  g.harvest()
  // Let each shipment finish the real route within the six-second interval.
  for(let tick=0;tick<120;tick++){g.t+=.05;R.advanceFreight(g,.05)}
  assert(!g.carts?.length)
  assert.equal(g.busy,staff)
  assert.equal(s[6],g.capacity)
 }
 const shipped=g.freight?.delivered||[]
 if(kinds.includes(6))assert.equal(shipped[3]-delivered[3],180*level)
 if(kinds.includes(2))assert.equal(shipped[1]-delivered[1],60*level)
 if(kinds.includes(3))assert.equal(shipped[2]-delivered[2],40*level)
 assert.equal(s[4],0)
 assert.equal(g.flour,0)
 assert.equal(s[1],20+(kinds.includes(2)?60*level:0))
 const food=(kinds.includes(6)?180:kinds.includes(18)?140:0)*level
 assert.equal(s[3],300+food-eaten)
 // Restore the starting food reserve. No fractional lots or unpaid stock.
 for(let i=1;i<=5;i++){
  const reserve=i===3?300:0
  while(s[i]<reserve)assert(g.trade(i,true))
  while(s[i]>=reserve+10)assert(g.trade(i,false))
  assert.equal(s[i],reserve)
 }
 return {staff,residents:s[6],eaten,bought,gold:s[0]-opening}
}
// Name, production buildings, input resource, ten-unit lots per level,
// expected gold after inputs, food replacement and sales (excluding capital).
const lines=[
 ['Market',[],0,0,[40,40,40]],
 ['Bread',[5,6],4,4,[122,188,254]],
 ['Smithy',[10],1,2,[56,72,88]],
 ['Smithy with mine',[10,22],1,2,[144,248,352]],
 ['Forge with mine',[22,35],1,1,[92,144,196]],
 ['Both with mine',[10,22,35],1,3,[196,352,508]],
 ['Wool',[42,43,44],0,0,[180,320,460]],
 ['Livestock',[17,18],0,0,[126,196,266]],
 ['Timber',[2],0,0,[88,136,184]],
 ['Stone',[3],0,0,[92,144,196]],
 ['Two cottages',[1,1],0,0,[16,2,-22]],
 ['Two cottages and court',[1,1,32],0,0,[26,12,-2]]
]
if(require.main===module)console.log('L1 | L2 | L3. Capital G/T/S/H, staff, residents, food used, input cost, gold change')
for(const [name,kinds,input,units,expected] of lines){
 const rows=[1,2,3].map(lv=>cycle(kinds,lv,input,units))
 assert.deepEqual(rows.map(r=>r.gold),expected,name)
 if(require.main===module)console.log(name,rows.map(r=>[r.capital.join('/'),r.staff,r.residents,r.eaten,r.bought,r.gold].join(' ')).join(' | '))
}
// A bulk order has the same price as repeated lots, or fails in full.
for(let i=1;i<=5;i++){
 const {g}=fixture([],1),{g:single}=fixture([],1)
 for(const buy of [true,false]){
  assert(g.trade(i,buy,100))
  for(let n=0;n<10;n++)assert(single.trade(i,buy))
  assert.deepEqual(g.stock,single.stock)
 }
 const before=g.stock.slice()
 for(const amount of [0,5,11,-10,NaN,Infinity,'50',1e6]){
  assert(!g.trade(i,true,amount)&&!g.trade(i,false,amount))
 }
 assert.deepEqual(g.stock,before)
}
// Treasury income is five gold per pair of staffed levels.
for(const market of [1,2,3])for(const treasury of [1,2,3]){
 const {g}=fixture([38],treasury)
 g.earn([0,100,100,0,0,0,0,50])
 const b=g.b.find(b=>b.k===7)
 while(b.lv<market)assert(g.upgrade(b))
 const start=g.stock[0]
 g.harvest()
 assert.equal(g.stock[0]-start,2+4*market+5*Math.min(market,treasury))
}
// No market, insufficient cash and partial lots must leave stores intact.
{
 const {g}=fixture([],1)
 const m=g.b.find(b=>b.k===7)
 m.off=true;g.staff()
 assert(!g.trade(1,true))
 m.off=false;g.staff()
 g.stock[0]=13;g.stock[1]=9
 const before=g.stock.slice()
 assert(!g.trade(1,true))
 assert(!g.trade(1,false))
 assert.deepEqual(g.stock,before)
}
console.log('36 market cycles, 9 treasury pairs and rejected transactions passed')

// E5. Separate immediate resale from paid production. Repeat ten times
// in the same settlement without resetting stock, shipments or cash.
for(let resource=1;resource<=5;resource++){
 const {g}=fixture([],1)
 const before=g.stock.slice()
 for(let i=0;i<10;i++){
  const cash=g.stock[0]
  assert(g.trade(resource,true)&&g.trade(resource,false))
  assert(g.stock[0]<cash)
  assert.deepEqual(g.stock.slice(1),before.slice(1))
 }
}
for(const [name,kinds,input,units,expected] of lines){
 if(!units&&name!=='Market')continue
 const {g}=fixture(kinds,1)
 for(let i=1;i<=10;i++){
  assert.equal(minute(g,kinds,1,input,units).gold,expected[0],name)
  assert.equal(g.stock[0],1000+expected[0]*i)
 }
 if(require.main===module)console.log(name,'ten-minute difference from market',g.stock[0]-1000-10*lines[0][4][0])
}
console.log('E5 immediate resale and repeated processing checks passed')
