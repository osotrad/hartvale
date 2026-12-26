// E5. Observe the same two player strategies on each campaign assault.
// A unit near the rival hall may be marching. Count those units separately.
const assert=require('node:assert/strict')
const campaign=require('./story.cjs')
const {dist}=require('./realm.cjs')
const round=t=>t==null?'':Math.round(t*20)/20
function run(mission,difficulty,strategy){
 let game,orderAt,arrival,near,guards
 function observe(g){
  if(!game){
   game=g
   const order=g.order.bind(g)
   g.order=(team,target,...args)=>{
    if(!orderAt&&target&&target===g.foe)orderAt=g.t
    return order(team,target,...args)
   }
  }
  const hall=g.foe
  if(!arrival&&orderAt&&hall&&g.soldiers.some(u=>dist(u,hall)<620)){
   arrival=g.t
   const nearby=g.u.filter(u=>u.red===hall.red&&u.hp>0&&dist(u,hall)<620)
   near=nearby.length
   guards=nearby.filter(u=>!u.raid&&!u.scout&&!(u.escortUntil>g.t)).length
  }
 }
 campaign(mission,{difficulty,strategy,lord:0,ticks:24000,observe})
 assert.equal(game.difficulty,difficulty)
 console.log([mission,difficulty,strategy,game.end||'timeout',round(game.t),round(orderAt),round(arrival),near,guards,game.wave,game.kills].join(','))
 return game.end==='Victory'
}
const tiers=process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4]
console.log('mission,tier,plan,result,seconds,first_order_s,first_arrival_s,near_hall,available_guards,waves,kills')
for(const d of tiers){
 assert(Number.isInteger(d)&&d>=0&&d<=4)
 for(const m of [5,10,15,18,24]){
  const standard=run(m,d,'standard'),alternate=run(m,d,m===10?'siege':'rush')
  if(!standard&&!alternate)process.exitCode=1
 }
}
