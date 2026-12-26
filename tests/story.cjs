// Scripted campaign strategy. Uses only exposed build, order, trade, policy and training rules.
const {setupBattle,missions,dist,escortWagon}=require('./realm.cjs')
const assert=require('node:assert/strict')
function campaign(n,options={}){
 // Blackwater uses a compact workshop district and an earlier siege train.
 if(n===10)return require('./blackwater.cjs')(options).end==='Victory'
 let lord=n>=22?7:[2,0,1,3,5,6,4,7][(n-1)%8]
 const g=setupBattle({mission:n,mode:1,map:missions[n][4],difficulty:options.difficulty??([5,15,20].includes(n)?0:2),lord,choices:{9:0,19:0},perks:[0,1,2].slice(0,n-1)})
 let hard=[5,15,18,20].includes(n)
 // Use a smaller first sortie on the later fortified approach, then give the
 // reserve time to rebuild before sending it through the same bottleneck.
 const rush=options.strategy==='rush'
 const [start,minArmy,interval]=n===18?[3800,19,2400]:hard?[4900,21,1800]:[3300,14,1800]
 let queue=[14,3,7,8,14,1,4,5,6,10,9,9,1,11,8,14,1,9,3,1,9,1,9,1,9,1,8]
 if(hard)queue=[14,3,7,8,14,1,4,5,6,10,9,9,1,11,8,14,1,9,3,1,9,1,9,1,8]
 if(!g.foe)queue=[14,3,14,1,4,5,6,1,7,1,11,4,5,6,1,1,1]
 if(n===13)queue.unshift(27,27,28)
 if(n===4)queue.splice(7,0,15)
 if(n===7)queue.splice(7,0,22)
 if(options.strategy==='steel')queue=[14,3,8,10,22,7,14,1,2,9,9,8,4,5,6]
 let post=0,last=0,escort=false
 const positions=[[564,1510],[962,1040],[717,1083],[1000,1210],[700,1530],[861,1088],[884,1540],[766,1640],[1020,1510],[830,1420],[1090,1310],[938,1420],[482,1400],[625,983],[1200,900],[900,1750]]
 for(let i=0;i<220;i++)positions.push([510+i%14*84,825+Math.floor(i/14)*85])
 for(let i=0;i<(options.ticks??18000)&&!g.end;i++){
  if(g.pending){
   let boon=[1,0,2][g.boons.length]
   g.boons.push(boon);g.pending=false
   if(boon===2)g.earn([180,0,0,0,0,0,0,50])
  }
  g.tick(.05)
  options.observe?.(g)
  if(i%30||g.end)continue
  if([12,13].includes(n)){g.tax=0;g.ration=1}
  if(n===4&&g.count(15)){
   for(let j of [-1,1])if(g.count(16)<2)g.build(16,{x:1150,y:1280+170*j},{x:1150,y:1280+45*j})
  }
  let k=queue[0]
  if(k)for(let [x,y] of positions)if(g.valid(k,{x,y})){
   if(g.build(k,{x,y}))queue.shift()
   break
  }
  if(n===21&&g.keep.lv<3)g.upgrade(g.keep)
  if(hard&&i>2260&&g.keep.lv<3)g.upgrade(g.keep)
  if(hard&&n!==18&&i>1200&&g.count(7)&&g.stock[0]>65&&g.stock[1]<90)g.trade(1,true)
  if(hard&&i>2500&&g.count(7)&&g.stock[0]<110&&g.stock[3]>145)g.trade(3,false)
  if(g.foe&&g.count(8)&&g.queue.length<2){
   let have=g.soldiers.filter(u=>u.kind===2||u.kind===19).length
   let kind=g.count(10)&&have<5&&n!==7?(have<3?2:19):g.soldiers.length%3?1:0
   if(hard)kind=g.count(10)&&have<6&&g.stock[5]>=6?2:g.soldiers.length%3===0?0:1
   g.train(kind)
  }
  let raider=g.raiders.find(u=>dist(u,g.keep)<640)
  if(raider)g.barrage(raider)
  if(n===8&&g.count(7)&&!escort){
   assert(escortWagon(g,g.soldiers).length>0)
   escort=true
  }
  if(i>(rush?2400:start)&&i-last>interval&&g.soldiers.length>=(rush?14:minArmy)&&[5,15,18,20,24].includes(n)&&g.foe){
   const force=hard&&!rush?g.soldiers.slice(4):g.soldiers
   if(options.sortie)options.sortie(g,force)
   else g.order(force,g.foe,'advance',1,false,g.foe.id)
   last=i;if(process.env.TRACE)console.log(n,i/20,g.soldiers.length,g.foe.hp,g.u.filter(u=>u.red).length)
  }
  if(i>(options.strategy==='steel'?800:1400)&&i-post>1000&&([7,9,14,17,22].includes(n)||!g.foe&&[5,20].includes(n))){
   post=i
   let posts=n===7?[0]:n===9?[2]:n===5?[1]:[0,1,2]
   for(let [j,k] of posts.entries()){
    const us=g.soldiers.filter(u=>u.kind!==2&&u.kind<17).filter((u,l)=>l%posts.length===j)
    g.order(us,g.estates[k],'advance',1)
   }
  }
 }
 if(!options.observe)console.log(n,g.goal,g.end||'timeout',Math.ceil(g.t),g.stock[6],g.kills,g.wave,g.estates.map(e=>e.owner).join(),queue.length)
 if(process.env.TRACE)console.log(g.stock,g.soldiers.length,g.foe?.hp,g.count(8),g.soldiers.slice(0,3).map(u=>[~~u.x,~~u.y,u.kind,u.cmd]));return g.end==='Victory'
}
if(require.main===module){
 let ns=process.argv.slice(2).map(Number)
 if(!ns.length)ns=Array.from({length:24},(_,i)=>i+1)
 assert(ns.map(n=>campaign(n)).every(Boolean))
}
module.exports=campaign
