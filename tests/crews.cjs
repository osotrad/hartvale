const assert=require('node:assert/strict')
const R=require('./realm.cjs')
// A stationary target outside the hall's range. No AI, healing or other
// shooters. Each speed batches the same 1,200 fixed steps into 100 ms frames.
function shots(kind,crews,speed){
 const g=R.setupBattle({mode:3,map:0,difficulty:2,lord:0})
 g.u=[]
 const engine=g.unit(kind,1100,1280)
 const mark=g.add(1,1320,1280,true)
 mark.hp=mark.max=100000
 g.issue(engine,{x:engine.x,y:engine.y,cmd:'hold'})
 for(let i=0;i<crews;i++){
  const a=2*Math.PI*i/10
  const u=g.unit(15,engine.x+88*Math.cos(a),engine.y+88*Math.sin(a))
  g.issue(u,{...u.home,cmd:'hold'})
 }
 const fire=g.hit
 let count=0
 g.hit=function(a,b,...args){
  if(a===engine&&b===mark)count++
  return fire.call(this,a,b,...args)
 }
 for(let frame=0;frame<600/speed;frame++)
  for(let i=0;i<speed*2;i++)g.tick(.05)
 assert(Math.abs(g.t-60)<.001)
 assert(count>0)
 return count
}
for(const kind of [2,19,20]){
 const rows=[.5,1,2,3].map(speed=>[0,1,2,10].map(n=>shots(kind,n,speed)))
 console.log({2:'Catapult',19:'Trebuchet',20:'Ballista'}[kind],rows[0])
 for(const row of rows)assert.deepEqual(row,rows[0])
 const [base,one,two,ten]=rows[0]
 assert(one>base&&one<=Math.ceil(1.4*base))
 assert.equal(two,one)
 assert.equal(ten,one)
}
// At the next support pulse, two allied crews of different households
// cannot share reloads. An idle engine cannot bank a future discount.
{
 const g=R.setupBattle({mode:0,map:0,rivals:3,difficulty:2,lord:0})
 const engine=g.unit(2,1350,1280,2),other=g.unit(2,1350,1360,3)
 const crew=g.unit(15,1350,1320,2),idle=g.unit(2,1420,1320,2)
 const far=g.unit(2,1350,1470,2)
 for(const unit of [engine,other,crew,idle,far])g.issue(unit,{...unit.home,cmd:'hold'})
 engine.wait=other.wait=far.wait=1;idle.wait=.06
 g.t=.98;g.tick(.05)
 assert(Math.abs(engine.wait-.55)<1e-6)
 assert.equal(idle.wait,0)
 assert.equal(other.wait,.95)
 assert.equal(far.wait,.95)
}
