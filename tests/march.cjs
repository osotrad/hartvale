const assert=require('node:assert/strict')
const R=require('./realm.cjs')
for(let map=0;map<16;map++){
 const g=R.setupBattle({map,mode:3,lord:0,difficulty:2})
 const y=R.MH/2
 for(let k=3;k<18;k++)g.unit([0,1,2,5,11,8][k%6],950+Math.floor(k/6)*33,y-110+(k%6)*32)
 const target={x:R.MW-1050,y,angle:0}
 g.order(g.soldiers,target,'move',1)
 const expected=g.u.map(u=>u.home)
 const files=new Set(g.u.map(u=>u.via?.[0]?.y))
 assert.equal(files.size,3)
 assert(g.u.every(u=>u.via?.length===R.field.channels.length*2))
 let snapshot=null,dry=true,atBridge=false
 for(let i=0;i<3300;i++){
  g.tick(.05)
  if(!g.u.every(u=>!R.nav(g,false)[R.cell(u.x,u.y)]))dry=false
  if(!atBridge&&g.u.some(u=>Math.abs(u.x-R.river(u.y))<60)){
   atBridge=true
   if(map===6)snapshot=Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
  }else if(snapshot)snapshot.tick(.05)
  if(g.u.every(u=>u.cmd==='guard'))break
 }
 assert(atBridge&&dry)
 const far=g.u.filter((u,i)=>R.dist(u,expected[i])>15||u.cmd!=='guard')
 if(far.length)console.log('regroup failed',map,far.map(u=>[u.id,Math.floor(u.x),Math.floor(u.y),u.via?.length,Math.round(R.dist(u,u.home))]))
 assert.equal(far.length,0)
 if(snapshot)assert.equal(JSON.stringify(snapshot.u),JSON.stringify(g.u))
 if(map===6){
  g.order(g.soldiers,{x:1080,y},'move',1)
  assert(g.u.every(u=>u.via?.length===4))
  const u=g.u[0]
  g.issue(u,{cmd:'hold',x:u.x,y:u.y})
  assert(!u.via)
  for(let t=0;t<3100;t++)g.tick(.05)
  assert(g.u.slice(1).every(v=>v.x<1200&&v.cmd==='guard'))
 }
}
console.log('18-unit companies crossed and reformed in all regions. Twin bridges, mid-march reload, reversal and cancellation passed.')
