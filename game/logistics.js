'use strict'
// Freight takes the same walkable routes as soldiers. A blocked delivery waits for a route revision.
const marketBuy=[0,14,22,9,6,35],marketSell=[0,8,13,5,3,22]
function freightBook(h){
 return h.freight??={delivered:[0,0,0,0],lost:[0,0,0,0],taken:[0,0,0,0],events:[]}
}
function logFreight(g,id,cart,key){
 const ledger=freightBook(g.side(id))
 ledger[key][cart.cargo]+=cart.amount
 if(key==='delivered')return
 ledger.events.unshift({key,at:g.t,x:cart.x,y:cart.y,cargo:cart.cargo,amount:cart.amount,source:cart.source})
 ledger.events.length=Math.min(ledger.events.length,6)
}
// An ambush reports a location. It never grants vision of an unseen attacker.
function supplyAlarm(g,id,p,resource){
 if(!id||!g.config||g.config.mission)return
 const h=g.side(id)
 h.relief={x:p.x,y:p.y,resource,until:g.t+54,guarded:false}
}
function manageSupplies(g,id){
 const h=g.side(id),a=h.relief
 if(!a)return false
 const s=h.stock,home=g.seat(id)
 if(!home)return false
 if(!a.guarded&&!(g.truce>g.t)){
  const guards=g.u.filter(u=>u.red===id&&!u.raid&&!u.scout&&!u.post&&u.hp>0&&!siegeRoles.has(u.kind))
   .sort((l,r)=>dist(l,a)-dist(r,a)).slice(0,2)
  for(let [i,u] of guards.entries()){
   const p=at(free(nav(g,id),{x:a.x,y:a.y+32*i}))
   g.issue(u,{...p,cmd:'advance'});u.escortUntil=g.t+20
  }
  a.guarded=guards.length>0
 }
 const present=k=>g.b.some(b=>b.red===id&&b.k===k&&b.hp>0)
 if(g.t>=a.until&&g.count(2,id)&&g.count(14,id)&&s[3]>=10&&h.loyalty>=65&&s[6]>=Math.min(g.beds(id),10)){
  h.ration=1;h.tax=1
  delete h.relief;g.staff();return false
 }
 // Preserve food and rebuild from earned timber. The hall still supplies two
 // timber each harvest, even after the last lumber camp and market are lost.
 g.staff()
 const second=s[3]<10&&g.b.filter(b=>b.red===id&&b.k===14&&b.hp>0).length<2
 const need=!present(14)?14:!present(2)?2:second?14:0
 if(g.count(7,id)){
  let buy=s[3]<10?3:need&&s[1]<costs[need][1]?1:0
  if(buy&&s[0]>=marketBuy[buy]){
   s[0]-=marketBuy[buy];s[buy]+=10
  }
 }
 if(need&&g.can(costs[need],id)){
  const away=Math.atan2(home.y-a.y,home.x-a.x)
  for(let i=0;i<72;i++){
   let angle=away+i*2.4,r=165+Math.sqrt(i)*47
   const p={x:home.x+Math.cos(angle)*r,y:home.y+Math.sin(angle)*r}
   if(g.build(need,p,null,id))break
  }
 }
 const ration=s[3]<22?0:1
 h.ration=ration
 if(h.loyalty<65&&s[3]>0)h.tax=0
 else if(h.tax===0)h.tax=1
 return !!need||!g.count(2,id)||!g.count(14,id)||s[3]<10
}
// Troops can plan a breach. A merchant must wait or take a detour.
const civilianMaps=new WeakMap()
function civilianGrid(g,red){
 const base=nav(g,red)
 if(!civilianMaps.has(base)){
  const grid=base.slice()
  for(let i=0;i<grid.length;i++)if(grid[i]>1)grid[i]=1
  civilianMaps.set(base,grid)
 }
 return civilianMaps.get(base)
}
// Choose a walkable loading point for both legs.
function workBay(g,b,slot=0){
 const m=civilianGrid(g,b.red)
 if(isSeat(b)||[25,26,45].includes(b.k))return at(free(m,{x:b.x,y:b.y+(isSeat(b)?76:46)}))
 // The original loading cell also anchors escorts and raid encounters.
 const first=at(free(m,b))
 if(slot===0)return first
 const side=first.x>b.x?1:-1
 return at(free(m,{x:first.x+side*24,y:first.y+18}))
}
// Carts, patrols and the field overlay all use this destination rule.
function cargoRoute(g,red,cargo,start){
 const grid=civilianGrid(g,red),hall=g.seat(red)
 const stores=g.b.filter(b=>b.red===red&&b.hp>0&&b.active&&(b.k===(cargo===3?26:25)||b.k===45))
 const sink=stores.reduce((best,b)=>dist(start,b)<dist(start,best)?b:best,hall)
 const end=workBay(g,sink),route=path(grid,start,end)
 return {end,route,sink:sink.id,stuck:!route.length&&dist(start,end)>1}
}
const freightPaths=new WeakMap()
function supplyLines(g){
 const buildings=g.b.filter(b=>!b.red&&b.active&&[2,3,6,14,25,26,45].includes(b.k))
 const key=g.rev+':'+buildings.map(b=>b.id).join(',')
 const cache=freightPaths.get(g)
 if(cache?.key===key)return cache.lines
 const lines=buildings.filter(b=>b.k<25).map(b=>{
  const start=workBay(g,b),cargo=b.k===2?1:b.k===3?2:3
  return {b,start,cargo,...cargoRoute(g,false,cargo,start)}
 })
 freightPaths.set(g,{key,lines})
 return lines
}
function patrolLine(g,line,selected){
 if(!line||line.stuck)return []
 const {b,start,end}=line
 const fit=u=>!u.red&&u.hp>0&&!u.post&&!u.garrison&&!siegeRoles.has(u.kind)
 const team=selected.length?selected.filter(fit):g.soldiers.filter(u=>fit(u)&&u.cmd==='guard'&&!u.aim&&!u.supplyPost&&!u.convoy)
  .sort((l,r)=>dist(l,start)-dist(r,start)).slice(0,2)
 for(let u of team){
  g.issue(u,{...start,cmd:'advance'})
  u.patrol=[end,start];u.supplyPost=b.id
 }
 return team
}
function refreshPatrols(g){
 const guards=g.u.filter(u=>u.supplyPost)
 if(!guards.length)return
 const lines=supplyLines(g)
 for(let u of guards){
  const line=lines.find(l=>l.b.id===u.supplyPost)
  if(!line)g.issue(u,{x:u.x,y:u.y,cmd:'guard'})
  else if(line.stuck){
   // Keep the post, but stop cycling between unreachable endpoints.
   if(u.patrol){
    u.patrol=null
    g.assign(u,{x:u.x,y:u.y,cmd:'hold'})
   }
  }else if(!u.patrol||!u.patrol.some(p=>dist(p,line.start)<1)||!u.patrol.some(p=>dist(p,line.end)<1))patrolLine(g,line,[u])
 }
}
// A worker owns one station until the return leg ends. Empty returns and
// trips for goods already accounted for by Classic or crafting never enter
// the shipment ledger, receive loot, or credit stock again.
const deliveryJobs=new Set([2,3,4,5,6,10,14,17,18,19,20,22,23,24,31,35,42,43])
function freePorter(g,b){
 const taken=c=>c.source===b.id
 const count=labor[b.k]||1
 for(let j=0;j<count;j++){
  const i=((b.nextPorter||0)+j)%count
  const busy=c=>taken(c)&&c.slot===i
  if(!g.carts?.some(busy)&&!g.haulers?.some(busy))return i
 }
 return -1
}
function depart(g,b,trip,slot){
 const start=workBay(g,b,slot)
 Object.assign(trip,start,{slot,kind:b.k,home:start,phase:'out',rev:-1})
 if(slot<labor[b.k])b.nextPorter=(slot+1)%labor[b.k]
}
function handDelivery(g,b,cargo){
 const slot=freePorter(g,b)
 if(slot<0)return
 const trip={red:b.red,source:b.id,cargo,hand:true}
 depart(g,b,trip,slot)
 ;(g.haulers??=[]).push(trip)
}
function ship(g,b,resource,amount){
 if(!amount)return
 if(!g.config){
  g.side(b.red).stock[resource]+=amount
  handDelivery(g,b,resource)
  return
 }
 g.carts??=[]
 const blocked=g.carts.find(c=>c.source===b.id&&c.cargo===resource&&
  c.stuck&&dist(c,c.home||workBay(g,b,0))<1)
 if(blocked){blocked.amount+=amount;return}
 const cart={red:b.red,source:b.id,cargo:resource,amount}
 // Do not hold up the next harvest on a long route. A relief carrier
 // starts at the doorway only when all staffed benches are still away.
 const slot=freePorter(g,b)
 depart(g,b,cart,slot<0?labor[b.k]:slot)
 g.carts.push(cart)
}
const unloadTime=.4
function planDelivery(g,c,home){
 const m=civilianGrid(g,c.red)
 if(m[cell(c.x,c.y)])Object.assign(c,at(free(m,c)))
 if(c.phase==='back'){
  const end=workBay(g,home,c.slot)
  if(home.id===c.source)c.home=end
  c.route=path(m,c,end)
  c.stuck=!c.route.length&&dist(c,end)>1
 }else{
  const {end,route,stuck,sink}=cargoRoute(g,c.red,c.cargo,c)
  c.route=route;c.stuck=stuck;c.sink=sink;c.bay=end
 }
 c.rev=g.rev
}
function travel(g,c,dt){
 const p=c.route[0]
 if(!p)return true
 const speed=(Math.abs(c.y-center)<55?105:75)*(1+Math.min(.75,g.count(37,c.red)*.25))
 const d=dist(c,p),a=Math.min(1,dt*speed/Math.max(.01,d))
 if(Math.abs(p.x-c.x)>.05)c.face=p.x>c.x?1:-1
 c.x+=(p.x-c.x)*a;c.y+=(p.y-c.y)*a
 if(a===1)c.route.shift()
 return false
}
function turnHome(g,c,lost=false){
 c.phase=lost?'back':'rise'
 c.elapsed=0;c.rev=-1;c.stuck=false;c.route=[]
 // Keep object identity for the last interpolated footstep.
 if(!c.hand)(g.haulers??=[]).push(c)
}
function moveDelivery(g,c,dt){
 const {red,cargo}=c
 const hall=g.seat(red)
 if(!hall)return false
 const returning=c.phase==='back'||c.phase==='rise'
 const source=c.rev!==g.rev||!c.phase?g.b.find(b=>b.id===c.source&&b.red===red&&b.hp>0):null
 // Existing saves can contain an outward cart from before workers owned trips.
 if(!c.phase){
  c.phase='out';c.kind=source?.k??(cargo===1?2:cargo===2?3:14)
  const slot=source?freePorter(g,source):0
  c.slot=slot<0?labor[c.kind]:slot
  if(source)c.home=workBay(g,source,c.slot)
  c.rev=-1
 }
 if(c.phase==='rise'){
  c.elapsed+=dt
  if(c.elapsed+1e-8>=unloadTime){c.phase='back';c.rev=-1}
  return true
 }
 if(c.phase==='unload'){
  // A demolished or suspended store can no longer take delivery.
  if(!g.b.some(b=>b.id===c.sink&&b.red===red&&b.hp>0&&(isSeat(b)||b.active))){
   c.phase='out';c.rev=-1
  }else{
   c.elapsed+=dt
   if(c.elapsed+1e-8>=unloadTime){
    if(!c.hand){g.side(red).stock[cargo]+=c.amount;logFreight(g,red,c,'delivered')}
    turnHome(g,c)
    return !!c.hand
   }
   return true
  }
 }
 if(c.rev!==g.rev)planDelivery(g,c,source||hall)
 if(!c.stuck&&travel(g,c,dt)){
  if(returning)return false
  c.phase='unload';c.elapsed=0
  return true
 }
 if(returning||c.hand)return true
 const nearby=(u,r)=>dist(c,u)<r&&clearLine(nav(g,red),c,u)
 const raider=!(g.truce>g.t)&&g.u.find(u=>u.hp>0&&!!u.red!==!!red&&nearby(u,50))
 if(raider&&!g.u.some(u=>u.red===red&&u.hp>0&&(u.supplyPost||u.escortUntil>g.t)&&nearby(u,75))){
  g.side(raider.red).stock[cargo]+=c.amount
  logFreight(g,red,c,'lost');logFreight(g,raider.red,c,'taken')
  supplyAlarm(g,red,c,cargo)
  g.effect('dust',c,.8)
  turnHome(g,c,true)
  return false
 }
 return true
}
function advanceFreight(g,dt){
 // Advance existing returns before transferring newly unloaded carts.
 if(g.haulers?.length)g.haulers=g.haulers.filter(c=>moveDelivery(g,c,dt))
 if(g.carts?.length)g.carts=g.carts.filter(c=>moveDelivery(g,c,dt))
}
const sightRange=o=>o.kind===9?660:defenses[o.k]?.sight||415
function reveal(g){
 if(!g.config?.fog)return
 const objects=[...g.b,...g.u],byId=new Map(objects.map(o=>[o.id,o]))
 for(let red of [false,true]){
  const own=objects.filter(o=>!!o.red===red&&o.hp>0&&!o.left)
  const ranges=own.map(sightRange)
  function inSight(o){
   for(let i=0;i<own.length;i++){
    const s=own[i],dx=s.x-o.x,r=ranges[i]
    if(Math.abs(dx)>=r)continue
    const dy=s.y-o.y
    if(dx*dx+dy*dy<r*r)return true
   }
   return false
  }
  for(let o of objects)if(!!o.red!==red){
   o.exposed=inSight(o)
   if(o.exposed)o.discovered=true
  }
  for(const group of [g.carts,g.haulers])for(const cart of group||[])if(!!cart.red!==red)
   cart.exposed=inSight(cart)
 }
 // A focus order remembers a sighting, never a live pointer through fog.
 function updateFocus(job,point){
  if(!job.focus)return false
  const target=byId.get(job.focus)
  if(target?.exposed){
   if(job.cmd==='attack'&&target.kind!=null){point.x=target.x;point.y=target.y}
   return false
  }
  job.focus=0
  if(job.cmd==='attack')job.cmd='advance'
  return true
 }
 for(const u of g.u){
  if(updateFocus(u,u.home)||u.aim&&!byId.get(u.aim)?.exposed){
   u.aim=0;u.scan=0;u.path=[];u.plan=null
  }
  for(const job of u.jobs)updateFocus(job,job)
  if(u.retaliate&&!byId.get(u.retaliate)?.exposed){
   u.retaliate=0;u.alertUntil=0
  }
 }
}
function visible(o){return !g.config?.fog||!o.red||o.exposed}
// Rasterize the soft mask in its existing 1:10 grid. Repeated canvas
// destination-out draws were expensive for overlapping patrols.
// The fully visible core is a contiguous clear. Only the fringe needs alpha
// multiplication. Gameplay sight always uses the original world positions.
const fogColor=new Uint32Array(new Uint8Array([7,20,37,188]).buffer)[0]
const sightDiscs=new Map()
// Quarter-cell offsets keep the feathered boundary moving smoothly.
function sightDisc(radius,fx,fy){
 const key=radius*16+fy*4+fx
 let rows=sightDiscs.get(key)
 if(rows)return rows
 const r=radius/10,half=Math.ceil(r)+1,cx=fx/4-.5
 rows=[]
 for(let v=-half;v<half;v++){
  const q=(v+.5-fy/4)**2
  const outer=Math.sqrt(Math.max(0,r*r-q))
  const inner=Math.sqrt(Math.max(0,.49*r*r-q))
  const left=Math.ceil(cx-outer),right=Math.ceil(cx+outer)
  const start=Math.ceil(cx-inner),end=Math.ceil(cx+inner)
  const fade=new Uint8ClampedArray(right-left)
  for(let d=left;d<right;d++)if(d<start||d>=end){
   fade[d-left]=(Math.sqrt((d-cx)**2+q)/r-.7)*255/.3
  }
  rows.push({left,right,start,end,fade})
 }
 sightDiscs.set(key,rows)
 return rows
}
function revealDisc(rgba,alpha,w,h,X,Y,radius){
 const rows=sightDisc(radius,X%4,Y%4)
 const x=X>>2,y=Y>>2
 for(let row=0;row<rows.length;row++){
  const line=y+row-rows.length/2
  if(line<0||line>=h)continue
  const {left,right,start,end,fade}=rows[row]
  const mid=line*w+x
  if(start<end)rgba.fill(0,mid+Math.max(start,-x),mid+Math.min(end,w-x))
  for(let d=Math.max(left,-x),stop=Math.min(start,w-x);d<stop;d++){
   if(rgba[mid+d])alpha[4*(mid+d)+3]*=fade[d-left]/255
  }
  for(let d=Math.max(end,-x),stop=Math.min(right,w-x);d<stop;d++){
   if(rgba[mid+d])alpha[4*(mid+d)+3]*=fade[d-left]/255
  }
 }
}
function fogLayer(){
 if(!g.config?.fog)return
 const mask=fogLayer.mask??=document.createElement('canvas')
 // Reuse the mask until a source changes cell, range or ownership.
 const sources=fogLayer.sources??=[]
 const w=Math.floor(MW/10),h=Math.floor(MH/10)
 let dirty=mask.width!==w||mask.height!==h,i=0
 for(const group of [g.b,g.u])for(const o of group)if(!o.red&&o.hp>0&&!o.left){
  const r=sightRange(o),x=clamp(Math.round(o.x*.4),0,w*4),y=clamp(Math.round(o.y*.4),0,h*4)
  if(sources[i]!==x||sources[i+1]!==y||sources[i+2]!==r)dirty=true
  sources[i++]=x;sources[i++]=y;sources[i++]=r
 }
 if(i!==sources.length){dirty=true;sources.length=i}
 if(dirty){
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const p=mask.getContext('2d')
  let pixels=fogLayer.pixels
  if(pixels?.width!==w||pixels.height!==h){
   pixels=fogLayer.pixels=p.createImageData(w,h)
   fogLayer.rgba=new Uint32Array(pixels.data.buffer)
  }
  const rgba=fogLayer.rgba
  rgba.fill(fogColor)
  for(let j=0;j<i;j+=3)revealDisc(rgba,pixels.data,w,h,sources[j],sources[j+1],sources[j+2])
  p.putImageData(pixels,0,0)
 }
 blitView(mask)
}
