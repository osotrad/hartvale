// A real standard-rules attack with only earned goods and build/train/order commands.
const {setupBattle,dist}=require('./realm.cjs')
const assert=require('node:assert/strict')
function siege(options={}){
 const g=setupBattle({mission:10,mode:1,map:9,difficulty:options.difficulty??2,lord:options.lord??1,choices:{9:0},perks:[0,1,2]})
 const sites=[[14,564,1510],[3,962,1040],[7,717,1083],[8,1000,1210],[14,700,1530],[1,861,1088],[4,884,1540],[5,766,1640],[6,1020,1510],[10,830,1420],[9,1090,1310],[9,938,1420],[1,482,1400],[11,625,983],[8,1200,900],[14,900,1750]]
 const heavy=options.strategy==='siege'
 let index=0,last=0
 for(let i=0;i<(options.ticks??12000)&&!g.end;i++){
  if(g.pending){
   let boon=[1,0,2][g.boons.length]
   g.boons.push(boon);g.pending=false
   if(boon===2)g.earn([180,0,0,0,0,0,0,50])
  }
  g.tick(.05)
  options.observe?.(g)
  if(i%30)continue
  let site=sites[index]
  if(site&&g.build(site[0],{x:site[1],y:site[2]}))index++
  if(g.count(8)&&g.queue.length<2){
   let have=g.soldiers.filter(u=>u.kind===2||u.kind===19).length
   g.train(g.count(10)&&have<(heavy?9:5)?(have<(heavy?6:3)?2:19):g.soldiers.length%3?1:0)
  }
  let raider=g.raiders.find(u=>dist(u,g.keep)<640)
  if(raider)g.barrage(raider)
  if(i>3200&&i-last>1800&&g.soldiers.length>=15){
   g.order(g.soldiers,g.foe,'advance',1,false,g.foe.id)
   last=i
  }
 }
 if(!options.observe)console.log('Blackwater',g.end,Math.round(g.t),'seconds',index,'sites',g.kills,'kills')
 return g
}
module.exports=siege
if(require.main===module)assert.equal(siege().end,'Victory')
