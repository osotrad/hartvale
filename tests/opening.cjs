// R3-BAL-01. Compare the opening of the five assault missions without
// player interference. Count only local guards who can respond to a threat.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function opening(mission,difficulty,lord){
 const g=R.setupBattle({mode:1,map:R.missions[mission][4],mission,lord,difficulty})
 const guards=[],training=[]
 let launch
 for(let i=0;i<4000;i++){
  g.tick(.05)
  const count=g.u.filter(u=>u.red===true&&!u.raid&&!u.scout&&!(u.escortUntil>g.t)&&
   u.hp>0&&R.dist(u,g.foe)<620).length
  if(g.wave&&!launch)launch={tick:i,seconds:+g.t.toFixed(2),count}
  guards.push(count)
  const order=g.enemy.queue[0]
  training.push(order?order.left/g.trainingRate(order.kind,true):Infinity)
 }
 assert(launch)
 return {guards,launch,training}
}
for(const [mission,lord] of [[5,5],[10,0],[15,4],[18,0],[24,7]]){
 const [normal,hard,brutal]=[2,3,4].map(d=>opening(mission,d,lord))
 for(const [tier,minimum] of [[hard,3],[brutal,5]]){
  assert(tier.launch.tick>=normal.launch.tick,'premature opening in mission '+mission)
  assert(tier.launch.count>=minimum)
 }
 // Opening protection covers the full 35-second regroup interval.
 // Later, distinguish a paid recruit finishing inside a second from a
 // missing reserve. Check every tick and report any actual headcount lag.
 let lag=0
 for(let i=hard.launch.tick;i<hard.guards.length;i++){
  if(hard.guards[i]>=normal.guards[i])continue
  lag++
  assert(i-hard.launch.tick>=35*20,'opening gap in mission '+mission)
  assert.equal(hard.guards[i]+1,normal.guards[i])
  assert(hard.training[i]<=1,'missing replacement in mission '+mission)
 }
 assert(lag<=20)
 console.log('Opening',mission,...[normal,hard,brutal].map(t=>[t.launch.seconds,t.launch.count]),'later lag (s)',lag/20)
}
