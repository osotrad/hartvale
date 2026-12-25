// Audit 22. Fixed scripted openings, not estimates of human skill.
// Use public construction and market actions without changing starting stock,
// population, terrain, income, difficulty, victory conditions or time limits.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const sites=[[564,1510],[963,1040],[717,1083],[1000,1210],[700,1530],[560,1060],
 [1090,1310],[861,1088],[884,1540],[766,1640],[1020,1510],[830,1420],[1088,1120],
 [1130,1600],[1190,1200],[420,1160],[430,1330],[400,1530],[1260,1020],[1340,1400]]
const plans={
 idle:[],simple:[14,14,7],extra:[14,14,14,7,7,7],trade:[14,14,14,7,7,7],
 bake:[7,5,6,7,7,7],steel:[14,14,14,7,10,22]
}
function play(strategy,map,delay=0){
 const g=R.setupBattle({mode:5,map,lord:0,difficulty:2})
 const stock=g.stock,plan=plans[strategy]
 let next=0,actions=0,last=0
 function record(){actions++;last=Math.round(g.t)}
 function deal(idx,buy){if(g.trade(idx,buy))record()}
 for(let i=0;i<14500&&!g.end;i++){
  if(i>=delay*20&&i%20===0){
   const k=plan[next]
   const spot=k&&sites.find(([x,y])=>g.valid(k,{x,y}))
   if(spot&&g.build(k,{x:spot[0],y:spot[1]})){next++;record()}
   if(g.count(7)){
    if(strategy==='bake'&&stock[4]<4&&i%120===100&&stock[3]<385)deal(4,true)
    if(strategy==='trade'&&next===plan.length){
     if(stock[1]>=10)deal(1,false)
     else if(stock[3]<350&&stock[0]>=459)deal(3,true)
    }
    if(strategy==='steel'&&stock[5]>=10)deal(5,false)
   }
  }
  g.tick(.05)
 }
 const tag=strategy+' '+map+' delay '+delay
 assert.equal(next,plan.length,tag)
 if(!delay)assert.equal(g.end,strategy==='idle'?'Fallen':'Victory',tag)
 else assert(['Fallen','Victory'].includes(g.end),tag)
 if(g.end==='Victory')assert(stock[0]>=450&&stock[3]>=350&&g.t<=720,tag)
 else assert(g.t>720)
 return {map,win:g.end==='Victory',time:+g.t.toFixed(2),actions,last,gold:stock[0],timber:stock[1],food:stock[3]}
}
for(const strategy of Object.keys(plans)){
 const rows=R.regions.map((_,i)=>play(strategy,i))
 const range=key=>[Math.min(...rows.map(r=>r[key])),Math.max(...rows.map(r=>r[key]))]
 if(require.main===module)console.log(strategy,'seconds',range('time'),'actions',range('actions'),'last',range('last'),'Hartvale',rows[0])
 if(process.env.TRACE)console.table(rows)
}
// Sensitivity to a late start. A fixed delay does not model human skill.
if(require.main===module)for(const delay of [30,60,120,180,240,300]){
 const rows=R.regions.map((_,i)=>play('simple',i,delay))
 const wins=rows.filter(r=>r.win),times=wins.map(r=>r.time)
 console.log('delay',delay,'wins',wins.length,'seconds',times.length?[Math.min(...times),Math.max(...times)]:[])
}
// Classic games select the default terrain before constructing a Realm.
R.selectRegion()
console.log('Economic Challenge passed on 16 maps with five winning plans and an idle control')
