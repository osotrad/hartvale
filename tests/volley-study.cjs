// E5 counterfactual. Only the observed test instance gets lethal volleys.
// Use the same player script and normal unit bounty. No change to game rules.
const assert=require('node:assert/strict')
const campaign=require('./story.cjs')
const {dist}=require('./realm.cjs')
function run(mission,difficulty,lethal){
 let end,shots=0,finishes=0
 function observe(g){
  if(end)return
  end=g
  const fire=g.barrage.bind(g)
  g.barrage=p=>{
   const targets=g.u.filter(u=>u.red&&u.hp>0&&u.hp<=70&&dist(u,p)<=110)
   if(!fire(p))return false
   shots++
   for(const u of targets){
    assert.equal(u.hp,1)
    finishes++
    if(lethal){u.hp=0;g.kills++;g.stock[0]+=3}
   }
   return true
  }
 }
 campaign(mission,{difficulty,observe,ticks:24000,lord:0,strategy:'standard'})
 assert.equal(end.difficulty,difficulty)
 return [end.end||'timeout',Math.round(end.t*20)/20,shots,finishes]
}
const tiers=process.argv.length>2?process.argv.slice(2).map(Number):[0,1,2,3,4]
console.log('mission,tier,base,seconds,shots,protected_hits,lethal,seconds_lethal,shots_lethal,volley_kills')
for(const tier of tiers){
 assert(Number.isInteger(tier)&&tier>=0&&tier<=4)
 for(let m=1;m<=24;m++){
  const base=run(m,tier,false)
  const trial=run(m,tier,true)
  if(!base[3])assert.deepEqual(trial,base)
  console.log([m,tier,...base,...trial].join(','))
 }
}
