// Follow one carrier through actual navigation. A return is never a second shipment.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function setup(){
 const g=R.setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:true})
 g.u=[]
 return g
}
function until(g,done){
 for(let i=0;i<800&&!done();i++)R.advanceFreight(g,.05)
 assert(done(),'delivery timed out')
}
for(const [kind,resource,store] of [[2,1,25],[3,2,45],[14,3,26],[6,3,26]]){
 const g=setup(),site=g.add(kind,1110,1280),sink=g.add(store,1360,1280)
 g.staff()
 const stock=g.stock[resource]
 R.ship(g,site,resource,6)
 const trip=g.carts[0],home={x:trip.x,y:trip.y},phases=new Set()
 let last=home
 for(let i=0;i<400;i++){
  const c=g.carts[0]||g.haulers?.[0]
  if(!c)break
  assert.equal(c,trip)
  assert.equal(g.carts.length+(g.haulers?.length||0),1)
  assert(R.dist(last,c)<=105*.05+1e-6,'jump in travel')
  phases.add(c.phase)
  if(c.phase==='out'||c.phase==='unload')assert.equal(g.stock[resource],stock)
  else assert.equal(g.stock[resource],stock+6)
  if(c.phase==='unload'||c.phase==='rise'){
   assert.equal(c.sink,sink.id)
   assert(R.dist(c,sink)<80)
  }
  last={x:c.x,y:c.y}
  R.advanceFreight(g,.05)
 }
 assert.deepEqual([...phases],['out','unload','rise','back'])
 assert.deepEqual(last,home)
 assert.equal(g.haulers.length,0)
 assert.equal(g.freight.delivered[resource],6)
}
{
 const g=setup(),site=g.add(2,1110,1280),sink=g.add(25,1360,1280)
 g.staff()
 R.ship(g,site,1,6)
 const c=g.carts[0]
 // Upgrade an in-flight save from before the return leg existed.
 for(const k of ['phase','slot','home','kind'])delete c[k]
 until(g,()=>c.phase==='unload')
 sink.off=true;g.staff()
 R.advanceFreight(g,.05)
 assert.equal(c.phase,'out')
 assert.equal(c.sink,g.keep.id)
 until(g,()=>c.phase==='back')
 const stock=g.stock[1]
 g.b=g.b.filter(b=>b!==site);g.rev++
 until(g,()=>!g.haulers.length)
 assert(R.dist(c,g.keep)<110)
 assert.equal(g.stock[1],stock)
}
{
 const g=setup(),mill=g.add(2,1450,1280),gate=g.add(15,1250,1280)
 for(const [x,y,X,Y] of [[1250,1100,1630,1100],[1630,1100,1630,1460],[1630,1460,1250,1460],[1250,1100,1250,1240],[1250,1320,1250,1460]]){
  const wall=g.add(16,(x+X)/2,(y+Y)/2)
  wall.a={x,y};wall.b={x:X,y:Y}
 }
 R.ship(g,mill,1,6)
 const c=g.carts[0]
 until(g,()=>c.phase==='back')
 gate.closed=true;g.rev++
 const parked={x:c.x,y:c.y}
 for(let i=0;i<50;i++)R.advanceFreight(g,.05)
 assert(c.stuck&&R.dist(c,parked)===0)
 gate.closed=false;g.rev++
 // Resume a returning worker in a gate crowded with soldiers. Both copies
 // must finish the same orders and never book the empty cart as cargo.
 for(let j=0;j<12;j++){
  const u=g.unit(j%2,950+j%4*30,1240+Math.floor(j/4)*28)
  g.issue(u,{x:1320+j%3*28,y:1190+Math.floor(j/3)*43,cmd:'move'})
 }
 let saved
 for(let i=0;i<350;i++){
  for(const r of saved?[g,saved]:[g]){
   r.t+=.05;R.advanceFreight(r,.05);r.fight(.05)
  }
  if(!saved&&Math.abs(c.x-gate.x)<15&&g.u.some(u=>R.dist(u,gate)<80)){
   saved=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
   saved.haulers[0].rev=-1
  }
 }
 assert(saved,'no shared gate crossing')
 assert(g.u.every(u=>u.x>gate.x),'straggler at the open gate')
 assert.deepEqual(saved.u,g.u)
 assert(!g.haulers.length&&!saved.haulers.length)
 assert.equal(saved.freight.delivered[1],6)
 assert.equal(R.dist(c,c.home),0)
 assert.equal(g.freight.delivered[1],6)
}
{
 R.selectRegion()
 const g=new R.Realm(0),field=g.add(14,1120,1280),before=g.stock[3]
 R.ship(g,field,3,6)
 const c=g.haulers[0]
 assert(c.hand&&g.stock[3]===before+6)
 until(g,()=>c.phase==='unload')
 until(g,()=>!g.haulers.length)
 assert.equal(g.stock[3],before+6)
 assert.equal(R.dist(c,c.home),0)
}
console.log('Continuous freight, storage, gate, legacy cart, demolition and Classic returns passed')
