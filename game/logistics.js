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
// Carts, patrols and the field overlay all use this destination rule.
function cargoRoute(g,red,cargo,start){
 const grid=civilianGrid(g,red),hall=g.seat(red)
 const stores=g.b.filter(b=>b.red===red&&b.active&&(b.k===(cargo===3?26:25)||b.k===45))
 const sink=stores.reduce((best,b)=>dist(start,b)<dist(start,best)?b:best,hall)
 const end=at(free(grid,sink)),route=path(grid,start,end)
 return {end,route,stuck:!route.length&&dist(start,end)>20}
}
const freightPaths=new WeakMap()
function supplyLines(g){
 const buildings=g.b.filter(b=>!b.red&&b.active&&[2,3,6,14,25,26,45].includes(b.k))
 const key=g.rev+':'+buildings.map(b=>b.id).join(',')
 const cache=freightPaths.get(g)
 if(cache?.key===key)return cache.lines
 const lines=buildings.filter(b=>b.k<25).map(b=>{
  const start=at(free(nav(g,false),b)),cargo=b.k===2?1:b.k===3?2:3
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
function ship(g,b,resource,amount){
 if(!amount)return
 const h=g.side(b.red)
 if(!g.config){h.stock[resource]+=amount;return}
 g.carts??=[]
 let m=nav(g,b.red),start=at(free(m,b))
 let blocked=g.carts.find(c=>c.source===b.id&&c.stuck&&c.cargo===resource&&dist(c,start)<1)
 if(blocked){blocked.amount+=amount;return}
 g.carts.push({...start,red:b.red,source:b.id,cargo:resource,amount,rev:-1})
}
function advanceFreight(g,dt){
 if(!g.carts?.length)return
 for(let cart of g.carts){
  const {red,cargo}=cart
  let hall=g.seat(red)
  if(!hall){cart.done=true;continue}
  if(cart.rev!==g.rev){
   let m=nav(g,red)
   if(m[cell(cart.x,cart.y)])Object.assign(cart,at(free(m,cart)))
   const {route,stuck}=cargoRoute(g,red,cargo,cart)
   cart.route=route;cart.stuck=stuck
   cart.rev=g.rev
  }
  if(!cart.stuck){
   let p=cart.route[0]
   if(!p){g.side(red).stock[cargo]+=cart.amount;logFreight(g,red,cart,'delivered');cart.done=true;continue}
   let d=dist(cart,p),speed=(Math.abs(cart.y-center)<55?105:75)*(1+Math.min(.75,g.count(37,red)*.25))
   let a=Math.min(1,dt*speed/Math.max(.01,d))
   cart.face=p.x>cart.x?1:-1
   cart.x+=(p.x-cart.x)*a;cart.y+=(p.y-cart.y)*a
   if(a===1)cart.route.shift()
  }
  const nearby=(u,r)=>dist(cart,u)<r&&clearLine(nav(g,red),cart,u)
  const raider=!(g.truce>g.t)&&g.u.find(u=>u.hp>0&&!!u.red!==!!red&&nearby(u,50))
  // An escort has to be close to this actual shipment to screen it.
  if(raider&&!g.u.some(u=>u.red===red&&u.hp>0&&(u.supplyPost||u.escortUntil>g.t)&&nearby(u,75))){
   g.side(raider.red).stock[cargo]+=cart.amount
   logFreight(g,red,cart,'lost');logFreight(g,raider.red,cart,'taken')
   supplyAlarm(g,red,cart,cargo)
   cart.done=true;g.effect('dust',cart,.8)
  }
 }
 g.carts=g.carts.filter(c=>!c.done)
}
const sightRange=o=>o.kind===9?660:defenses[o.k]?.sight||415
function reveal(g){
 if(!g.config?.fog)return
 const objects=[...g.b,...g.u],byId=new Map(objects.map(o=>[o.id,o]))
 for(let red of [false,true]){
  const own=objects.filter(o=>!!o.red===red&&o.hp>0&&!o.left)
  for(let o of objects)if(!!o.red!==red){
   o.exposed=own.some(s=>dist(s,o)<sightRange(s))
   if(o.exposed)o.discovered=true
  }
  for(const cart of g.carts||[])if(!!cart.red!==red)
   cart.exposed=own.some(s=>dist(s,cart)<sightRange(s))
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
function fogLayer(){
 if(!g.config?.fog)return
 const mask=fogLayer.mask??=document.createElement('canvas')
 // Cache only the rendering inputs. Visibility and discovery still run on
 // every simulation tick. A move, death, conversion or range change invalidates.
 const sources=fogLayer.sources??=[]
 const w=Math.floor(MW/10),h=Math.floor(MH/10)
 let dirty=mask.width!==w||mask.height!==h,i=0
 for(const group of [g.b,g.u])for(const o of group)if(!o.red&&o.hp>0&&!o.left){
  const r=sightRange(o)
  if(sources[i]!==o.x||sources[i+1]!==o.y||sources[i+2]!==r)dirty=true
  sources[i++]=o.x;sources[i++]=o.y;sources[i++]=r
 }
 if(i!==sources.length){dirty=true;sources.length=i}
 if(dirty){
  if(mask.width!==w||mask.height!==h){mask.width=w;mask.height=h}
  const p=mask.getContext('2d')
  p.globalCompositeOperation='source-over';p.clearRect(0,0,w,h)
  p.fillStyle='#071425bc';p.fillRect(0,0,w,h)
  p.globalCompositeOperation='destination-out'
  // Moving armies used to allocate a new radial gradient per soldier
  // on each dirty tick. Reuse the same soft disc for equal sight radii.
  const discs=fogLayer.discs??=new Map()
  for(let j=0;j<i;j+=3){
   const x=sources[j]/10,y=sources[j+1]/10,r=sources[j+2]/10
   const half=Math.ceil(r)+1
   if(!discs.has(r)){
    const stamp=document.createElement('canvas')
    stamp.width=stamp.height=half*2
    const q=stamp.getContext('2d')
    const f=q.createRadialGradient(half,half,r*.7,half,half,r)
    f.addColorStop(0,'black');f.addColorStop(1,'transparent')
    q.fillStyle=f;q.fillRect(0,0,stamp.width,stamp.height)
    discs.set(r,stamp)
   }
   p.drawImage(discs.get(r),x-half,y-half)
  }
 }
 blitView(mask)
}
