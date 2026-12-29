'use strict'
const clamp=(n,a,b)=>Math.min(b,Math.max(a,n)), dist=(a,b)=>Math.hypot(a.x-b.x,a.y-b.y)
const resources=['Gold','Timber','Stone','Food','Wheat','Steel','People','Honour']
const goods=[0,1,2,3,6,7], names=['Keep','Cottage','Sawmill','Quarry','Wheat field','Windmill','Bakery','Market','Barracks','Watchtower','Smithy','Chapel','Redspire','Catapult','Orchard','Gatehouse','Stone wall']
const costs=[[],[0,18],[0,25],[0,30],[0,16],[0,28,8],[0,26,10],[15,30],[0,45,18],[0,10,24],[10,30,15],[30,25,30],[],[],[0,22],[0,14,18],[0,0,6]]
const sizes=[164,85,104,110,108,103,96,110,121,76,101,94,164,62,102,113,0]
const health=[1100,150,175,195,95,160,155,175,320,370,220,190,1100,0,105,440,245]
const labor=[0,0,2,2,1,1,1,1,2,1,2,1,0,0,1,1,0]
const descriptions=['Fires on raiders and shelters 8 villagers. Losing it ends your reign.','Room for 6 more villagers.','Cuts 6 timber per harvest.','Extracts 4 stone per harvest.','Grows 4 wheat per harvest.','Grinds 4 wheat into 4 flour per harvest.','Bakes 4 flour into 18 food per harvest.','Unlocks trade and earns 4 gold each harvest.','Trains troops. Adds 10 army slots per level.','Fires arrows at enemies within 215 paces.','Turns 2 timber into 2 steel per harvest.','Adds 12 loyalty and earns 1 honour per harvest.','Destroy this stronghold to conquer the valley.','','Produces 6 food per harvest.','Stops raiders and shoots through arrow slits.','Tap two endpoints to raise a barrier. Costs 6 stone per 60 paces.']
const modes=[
 ['Border war','Survive four raids or destroy Redspire.'],
 ['Conquest','Raze Redspire under relentless attacks.'],
 ['Last stand','Endure increasingly powerful raids.'],
 ['Peaceful valley','Build freely with ample supplies and no raids.']]
const troopNames=['Swordsman','Longbow','Catapult']
const trainCost=[[18,0,0,4],[22,6,0,3],[46,26,10,0,0,6]]
const ranks=['Timber hall','Stone manor','Royal keep']
const buildTime=k=>k===16?3:[8,9,11,15].includes(k)?10:6
const isSeat=b=>b.k===0||b.k===12
const estateNames=['Pinewatch','King’s Ford','Amber Fields'],estateRes=[1,0,3]
const marchSpeeds=[72,75,49]
armory()
const formations=['Line','Block','Wedge']
// Defense capabilities. A wall junction permits a friendly wall endpoint
// inside the building footprint. Vision begins when construction finishes.
const defenses={
 0: {range:182,sight:640},
 9: {range:215,sight:565,posts:4,junction:true},
 12:{range:182,sight:640},
 15:{range:150,posts:4,junction:true},
 16:{range:0,posts:4,junction:true},
 29:{range:265,sight:565,posts:4},
 30:{range:154,posts:4},
 41:{range:290},
 46:{range:110}
}
const fortRange=b=>defenses[b.k]?.range?defenses[b.k].range+(b.lv-1)*15:0
const fortDamage=b=>defenses[b.k]?.range?14+6*(b.lv-1):0
const postSlots=b=>defenses[b.k]?.posts||0
const postArcher=u=>[1,7,8].includes(u.kind)
function household(){return {stock:[108,145,32,76,0,0,8,15],loyalty:82,flour:0,tax:1,ration:1,feast:0,busy:0,queue:[],rally:null}}
function slots(units,p,form=0){
 let us=[...units].sort((a,b)=>a.kind-b.kind||a.id-b.id)
 let x=0,y=0
 for(let u of us){x+=u.x;y+=u.y}
 let angle=p.angle??Math.atan2(p.y-y/us.length,p.x-x/us.length)
 let dx=Math.cos(angle),dy=Math.sin(angle)
 if(form!==2)us.sort((a,b)=>a.kind-b.kind||((a.y-b.y)*dx-(a.x-b.x)*dy))
 let width=p.width|| (form===0?Math.min(10,us.length):Math.ceil(Math.sqrt(us.length)))
 return us.map((u,i)=>{
  let lateral=(i%width-(Math.min(width,us.length-Math.floor(i/width)*width)-1)/2)*32
  let depth=Math.floor(i/width)*35
  if(form===2&&!p.width){lateral=Math.ceil(i/2)*(i%2?-1:1)*27;depth=Math.ceil(i/2)*24}
  return {u,x:clamp(p.x-depth*dx-lateral*dy,100,MW-100),y:clamp(p.y-depth*dy+lateral*dx,110,MH-110)}
 })
}
// Only the campaign objectives that actually require repelling raids.
const defenseRaids={3:1,4:2,14:2,19:3,23:5}
const firstCallAt=120
const fortifiedMissions=new Set([10,18,24])
const assaultMissions=new Set([5,15,...fortifiedMissions])
class Realm{
 constructor(mode=0){
  Object.assign(this,household())
  this.enemy=household();this.mode=mode;this.t=0;this.next=mode===1?94:132;this.wave=0;this.kills=0;this.rev=0
  if(mode===3)this.stock=[1200,1500,1500,800,50,60,14,200]
  this.boons=[];this.uid=1;this.b=[];this.u=[];this.volley=0;this.fx=[];this.msg='';this.end='';this.tasks=0;this.pending=false;this.started=false
  this.estates=field.estates.map(e=>({...e,owner:0,meter:0}))
  this.groups={};this.thinkAt=4;this.draft=0;this.lane=1;this.report=[];this.scout=45
  for(let red of mode===3?[false]:[false,true]){
   let x=red?MW-760:760,d=red?-1:1
   this.add(red?12:0,x,center,red)
   this.add(1,x-134*d,center+99,red)
   this.add(2,x-210*d,center-82,red)
   for(let i=0;i<3;i++)this.unit(i===2?1:0,x+d*(156-i*11),center+35+i*33,red)
  }
  this.staff()
 }
 get keep(){return this.b.find(b=>b.k===0)}
 get foe(){return this.b.find(b=>b.k===12&&b.hp>0)||(!this.config&&this.b.find(b=>b.k===12))}
 seat(red){return red?this.b.find(b=>b.k===12&&b.red===red&&b.hp>0):this.keep}
 factions(){return this.allies?[false,true,...Object.keys(this.allies).map(Number)]:[false,true]}
 get raiders(){return this.u.filter(u=>u.red&&u.raid)}
 raiding(id){return this.u.some(u=>u.red===id&&u.raid)}
 get raid(){return this.u.some(u=>u.red&&u.raid)}
 get nextMuster(){
  // The original lord uses the realm clock. Successors keep their own.
  const id=this.foe?.red
  if(!id||id===true)return {at:this.next,lane:this.lane}
  return {at:this.side(id).next,lane:id===2?0:2}
 }
 get spottedRaid(){return this.u.some(u=>u.red&&u.raid&&(!this.config?.fog||u.exposed))}
 get soldiers(){return this.u.filter(u=>!u.red)}
 get capacity(){return this.beds(false)}
 beds(red){return 8+6*this.count(1,red)}
 get limit(){return this.slotsFor(false)}
 slotsFor(red){
  let limit=Math.min(110,6+10*this.count(8,red)+8*this.count(41,red))
  if(!red||!this.config?.mission)return limit
  let n=this.config.mission,allied=red!==true
  // Long opening intervals used to let Story forts accumulate a larger
  // defense than Brutal. Limit new recruitment, never remove existing units.
  if(!allied&&fortifiedMissions.has(n)&&this.difficulty<2)
   return Math.min(limit,this.difficulty===0?8:12)
  let reserve=allied?5:n<=5?8:n<=10?14:18
  return Math.min(limit,reserve+[0,4,12,24,48][this.difficulty])
 }
 get idle(){return this.stock[6]-this.busy}
 side(red){return red===true?this.enemy:red?this.allies[red]:this}
 count(k,red=false){let n=0;for(let b of this.b)if(b.red===red&&b.k===k&&b.active)n+=b.lv;return n}
 can(c,red=false){let s=this.side(red).stock;return c.every((v,i)=>s[i]>=v)}
 spend(c,red=false){
  let s=this.side(red).stock
  if(!this.can(c,red)){if(!red)this.msg='Need more '+resources[c.findIndex((v,i)=>s[i]<v)].toLowerCase();return false}
  c.forEach((v,i)=>s[i]-=v);return true
 }
 earn(c){c.forEach((v,i)=>this.stock[i]+=v)}
 trade(resource,buy,quantity=10){
  if(!Number.isInteger(resource)||!marketBuy[resource]||!this.count(7))return false
  const lot=Array(6).fill(0)
  if(!Number.isSafeInteger(quantity)||quantity<10||quantity%10)return false
  lot[resource]=quantity
  const gold=[quantity/10*(buy?marketBuy[resource]:marketSell[resource])]
  if(!Number.isSafeInteger(gold[0])||!Number.isSafeInteger(buy?this.stock[resource]+quantity:this.stock[0]+gold[0]))return false
  if(!this.spend(buy?gold:lot))return false
  this.earn(buy?lot:gold)
  return true
 }
 // Emergency assignment is voluntary. Never switch a suspended site back on.
 eligibleOrchard(b){
  return b.red===false&&b.k===14&&b.hp>0&&!b.left&&!b.off
 }
 get idleOrchard(){
  if(this.stock[3]||this.orchardId||this.count(14))return null
  let best=null
  for(const b of this.b)if(this.eligibleOrchard(b)&&(!best||b.lv>best.lv))best=b
  return best
 }
 reserveOrchard(enable){
  if(enable){
   const orchard=this.idleOrchard
   if(!orchard)return false
   this.orchardId=orchard.id
  }else{
   if(!this.orchardId)return false
   delete this.orchardId
  }
  this.staff()
  return true
 }
 staff(){
  for(let red of this.factions()){
   let h=this.side(red),n=h.stock[6]
   const priority=k=>k===14?0:k===2?1:k===7?2:3
   let jobs=h.relief?this.b.filter(b=>b.red===red).sort((a,b)=>priority(a.k)-priority(b.k)):this.b
   // In late Survival a rebuilt barracks may otherwise be last in line.
   // Keep the first market and all food jobs ahead of additional markets.
   if(red===true&&this.lateSurvival&&!h.relief){
    const first=jobs.find(b=>b.red===red&&b.k===7&&!b.off&&!b.left&&b.hp>0)
    const spare=b=>b.red===red&&b.k===7&&b!==first
    if(first)jobs=[...jobs.filter(b=>!spare(b)),...jobs.filter(spare)]
   }
   if(!red&&this.orchardId){
    const orchard=this.b.find(b=>b.id===this.orchardId&&this.eligibleOrchard(b))
    // Keep the original save/build order for all other workplaces.
    if(orchard)jobs=[orchard,...jobs.filter(b=>b!==orchard)]
    else delete this.orchardId
   }
   for(let b of jobs)if(b.red===red){
    const reserve=h.relief&&h.stock[1]<30&&[10,23,35].includes(b.k)
    const was=b.active
    b.active=b.hp>0&&!b.left&&!b.off&&!reserve&&n>=labor[b.k]
    if(was!==b.active&&[25,26,45].includes(b.k))this.rev++
    if(b.active)n-=labor[b.k]
   }
   h.busy=h.stock[6]-n
  }
 }
 add(k,x,y,red=false){
  let max=health[k],b={k,x,y,red,max,hp:max,id:this.uid++,lv:1,wait:0,active:true}
  this.b.push(b);this.rev++;return b
 }
 owns(p,red=false){
  return dist(p,this.seat(red))<980||this.estates.some(e=>e.owner===(red?-1:1)&&dist(p,e)<470)
 }
 // A preview uses only visible obstacles. Actual construction always
 // checks the full realm, even if the player cannot see the obstruction.
 preview(k,p,start=null,staticOnly=false){
  return this.valid(k,p,start,false,staticOnly,!!this.config?.fog)
 }
 valid(k,p,start,red=false,staticOnly=false,visibleOnly=false){
  return !this.placementError(k,p,start,red,staticOnly,visibleOnly)
 }
 placementError(k,p,start,red=false,staticOnly=false,visibleOnly=false){
  if(!staticOnly&&this.wagon&&dist(this.wagon,start?nearby(this.wagon,start,p):p)<sizes[k]*.42+26)return 'Keep the wagon route clear'
  if(!ground(p,sizes[k]*.33))return 'Choose open land away from water and trees'
  if(!this.owns(p,red))return 'Build closer to your hall or a held estate'
  if(this.estates.some(e=>dist(e,p)<70))return 'Leave room around the flag'
  if(start){
   let l=dist(p,start)
   if(l<32||l>380)return 'Choose a wall length of 32–380 paces'
   for(let i=0;i<l;i+=18){
    let q={x:start.x+(p.x-start.x)*i/l,y:start.y+(p.y-start.y)*i/l}
    if(!ground(q)||!this.owns(q,red)||this.estates.some(e=>dist(e,q)<60))return 'Keep the entire wall on open land you control'
   }
  }
  for(let b of this.b){
   if(visibleOnly&&b.red&&!b.exposed)continue
   if(k===16&&defenses[b.k]?.junction&&red===b.red)continue
   let a=start?nearby(b,start,p):p
   if(edge(a,b)<sizes[k]*.42+12)return 'Choose another site'
  }
  if(!staticOnly&&this.u.some(u=>!!u.red!==!!red&&(!visibleOnly||u.exposed)&&dist(u,p)<145))return 'Choose another site'
  return ''
 }
 build(k,p,start=null,red=false){
  const reason=k===16&&!start?'Start on open ground':this.placementError(k,p,start,red)
  if(reason){if(!red)this.msg=reason;return false}
  let c=k===16?[0,0,6*Math.ceil(dist(p,start)/60)]:costs[k]
  if(!this.spend(c,red))return false
  let b=this.add(k,p.x,p.y,red)
  if(start){
   b.a={...start};b.b={...p};b.x=(start.x+p.x)/2;b.y=(start.y+p.y)/2
   b.max=b.hp=Math.ceil(130+dist(start,p)*1.45)
  }
  b.paid=c;b.left=buildTime(k);b.active=false
  let grid=nav(this,red)
  for(let u of this.u)if(u.red===red&&!u.garrison&&grid[cell(u.x,u.y)]){
   let p=at(free(grid,u))
   u.x=p.x;u.y=p.y;u.plan=null
   if(['hold','guard'].includes(u.cmd))u.home=p
  }
  this.effect('dust',b,1)
  if(!red)this.msg=names[k]+' · Building for '+b.left+'s'
  return true
 }
 upgrade(b){
  if(b.lv>=3||b.left||b.k===16)return false
  if(!this.spend(upgradeCost(b),b.red))return false
  b.lv++;let gain=isSeat(b)?550:120;b.max+=gain;b.hp+=gain;this.staff()
  this.effect('dust',b,1)
  return true
 }
 unit(kind,x,y,red=false){
  let max=types[kind][0]
  let u={kind,x,y,red,id:this.uid++,max,hp:max,wait:0,home:{x,y},face:red?-1:1,
   cmd:'guard',jobs:[],path:[],stride:0,scan:0,dir:0,walk:false}
  this.u.push(u);return u
 }
 train(kind,red=false){
  let h=this.side(red)
  if(!this.count(8,red)){if(!red)this.msg='Finish and staff a barracks first';return false}
  if(this.u.filter(u=>u.red===red).length+h.queue.length>=this.slotsFor(red)){if(!red)this.msg='Build or upgrade a barracks for more troops';return false}
  if(h.queue.length>=8){if(!red)this.msg='Training queue full';return false}
  if(this.spend(trainCost[kind],red)){h.queue.push({kind,left:types[kind][8]});return true}
  return false
 }
 issue(u,job,append=false){
  if(u.convoy)delete u.convoy
  if(u.supplyPost)delete u.supplyPost
  if(append)u.patrol=null
  if(append&&u.cmd!=='guard'&&u.cmd!=='hold'){
   if(u.jobs.length<16)u.jobs.push(job)
   return
  }
  u.jobs=[];u.patrol=null;this.assign(u,job)
 }
 assign(u,job){
  u.via=job.via||null;u.inRank=!!job.via
  u.post=job.post||0;u.facing=job.facing??null;u.garrison=0
  u.home={x:job.x,y:job.y};u.cmd=job.cmd;u.focus=job.focus||0;u.pace=job.pace||marchSpeeds[u.kind]
  u.path=[];u.aim=0;u.scan=0;u.plan=null;u.walk=false;u.waitPath=0
 }
 blocksOrder(p,cmd,focus){
  if(!(this.truce>this.t))return false
  // New orders only. Do not let a march queued during peace cross on
  // expiry. Use a straight public frontier while any hall is unscouted
  // so probing different latitudes cannot trace a hidden protection ring.
  const blocked=this.b.some(b=>{
   if(!b.red||!isSeat(b)||b.hp<=0)return false
   if(this.config?.fog&&!b.discovered&&!b.exposed)return p.x>=MW-760-truceRadius-2*C
   return dist(p,b)<truceRadius||dist(at(cell(p.x,p.y)),b)<truceRadius+C*Math.SQRT1_2
  })
  if(cmd==='attack'||focus||blocked){
   this.msg=cmd==='attack'||focus?'Attack blocked by truce':'Destination restricted during truce'
   return true
  }
  return false
 }
 order(us,p,cmd='move',formation=0,append=false,focus=0){
  if(!us.length||!us[0].red&&this.blocksOrder(p,cmd,focus))return
  let pace=Math.min(...us.map(u=>marchSpeeds[u.kind]))
  // A moving target can change banks during pursuit. Only bind ground orders
  // and stationary objectives to a planned crossing.
  let crossing=p.kind==null?crossingOrders(this,us,p,append):null
  const line=slots(us,p,formation)
  for(const slot of line){
   const m=nav(this,slot.u.red)
   if(m[cell(slot.x,slot.y)])Object.assign(slot,at(free(m,slot)))
   if(!slot.u.red&&this.blocksOrder(slot,cmd,focus))return
  }
  for(let {u,x,y} of line){
   this.issue(u,{x,y,cmd,focus,pace,via:crossing?.get(u.id),facing:p.angle==null?null:Math.cos(p.angle)},append)
  }
  if(!us[0].red){
   this.effect(cmd==='attack'?'strike':'flag',p,1.25)
   this.msg=(append?'Queued · ':'')+({move:'March',advance:'Attack move',attack:'Focus fire'}[cmd]||'Orders')+' · '+us.length
  }
 }
 effect(type,p,life,target){
  if(this.config?.fog&&p.red&&!p.exposed)return
  this.fx.push({type,x:p.x,y:p.y,life,total:life,X:target?.x,Y:target?.y})
 }
 // Legacy saves only recorded the coalition. A missing or defeated
 // owner passes the grant to the first surviving household.
 estateClaimant(e){
  if(e.owner!==-1)return null
  return e.lord&&this.seat(e.lord)?e.lord:this.foe?.red
 }
 estateLord(e){
  if(e.owner!==-1)return null
  return e.lord=this.estateClaimant(e)
 }
 // A request changes one deadline. Spending, orders and objectives still
 // go through the normal AI turn. A failed muster keeps its retry delay.
 get defenseTarget(){return defenseRaids[this.config?.mission]||0}
 get challengeTime(){
  if(this.wave>=this.defenseTarget||!this.foe||this.end||this.raid||this.pending||
     this.truce>this.t||this.calledWave===this.wave)return null
  // A truce clears eligibility until the next repulse. Old mid-wave
  // saves without a recorded regroup deadline must also wait.
  if(this.wave?!(this.regroupBy>0):this.regroupBy===0)return null
  const at=Math.max(this.t,this.wave?this.regroupBy:firstCallAt)
  return this.next>at?at:null
 }
 canChallenge(){
  return this.challengeTime!==null&&(this.wave>0||this.t>=firstCallAt)
 }
 challenge(){
  if(!this.canChallenge())return false
  this.next=this.challengeTime
  this.calledWave=this.wave
  return true
 }
 canTruce(){
  if(this.raid||!this.foe||this.truce>this.t)return false
  const keeps=this.b.filter(b=>b.k===12&&b.hp>0)
  return !this.u.some(u=>u.hp>0&&(u.red?dist(u,this.keep)<truceRadius:keeps.some(b=>dist(u,b)<truceRadius)))
 }
 signTruce(){
  if(!this.config||!this.canTruce()||!this.spend([75]))return false
  this.side(this.foe.red).stock[0]+=75
  this.truce=this.t+60
  this.deferRaids()
  return true
 }
 deferRaids(){
  if(this.defenseTarget)this.regroupBy=0
  for(const h of [this,...Object.values(this.allies||{})])h.next=Math.max(h.next,this.truce+5)
 }
 endTruce(){
  // Breaking peace never shortens a lord's scheduled muster delay.
  if(this.truce>this.t)this.deferRaids()
  this.truce=0
 }
 restoreTruce(){
  if(!(this.truce>this.t))return
  this.deferRaids()
  // Old saves allowed troops to camp inside a protected perimeter.
  for(const u of this.u)if(this.b.some(b=>isSeat(b)&&!!b.red!==!!u.red&&b.hp>0&&dist(b,u)<truceRadius)){
   const m=troopGrid(this,u.red),p=at(free(m,u,80))
   u.x=p.x;u.y=p.y
   this.issue(u,{...p,cmd:'guard'})
  }
 }
 harvest(){
  this.staff()
  for(let red of this.factions()){
   if(!this.seat(red))continue
   let h=this.side(red),s=h.stock,old=s.slice(),tally=k=>this.count(k,red)
   let bonus=!red&&this.boons.includes(0)?1.5:1
   s[1]+=2
   for(let b of this.b)if(b.red===red&&b.active){
    if(b.k===2)ship(this,b,1,Math.round(6*bonus*b.lv))
    if(b.k===3)ship(this,b,2,Math.round(4*bonus*b.lv))
    if(b.k===14)ship(this,b,3,6*b.lv*(this.config?.mission===11?.5:1))
   }
   for(let [i,e] of this.estates.entries())if(red?this.estateLord(e)===red:e.owner===1)s[estateRes[i]]+=i===1?4:7
   s[4]+=4*tally(4)
   const amount=Math.min(s[4],4*tally(5));h.flour+=amount;s[4]-=amount
   // Direct craft accounting stays intact. Each producing site sends its own worker.
   let milled=amount
   for(const b of this.b)if(b.red===red&&b.active){
    if(b.k===4)handDelivery(this,b,3)
    if(b.k===5&&milled>0){handDelivery(this,b,3);milled-=4*b.lv}
   }
   // A cart must travel from the bakery that actually used the flour.
   // Full batches yield 18 food (9 in winter), so only the last may round.
   if(h.flour>0)for(const bakery of this.b){
    if(bakery.red!==red||bakery.k!==6||!bakery.active)continue
    const flour=Math.min(h.flour,4*bakery.lv)
    h.flour-=flour
    const bread=Math.floor(flour*4.5)
    if(!red)this.baked=(this.baked||0)+bread
    ship(this,bakery,3,this.config?.mission===11?Math.floor(bread/2):bread)
    if(!h.flour)break
   }
   let morale=produceGoods(this,red,h,s,tally)
   s[0]+=Math.floor(s[6]*[0,.32,.59][h.tax])+4*tally(7)
   s[7]+=tally(11)+(h.loyalty>=85?1:0)
   let hunger=Math.ceil((s[6]+this.u.filter(u=>u.red===red&&!u.selfSupplied).length*.42)*[.24,.48,.75][h.ration])
   s[3]=Math.max(0,s[3]-Math.max(1,hunger-2*tally(26)))
   let want=s[3]?83+morale+[13,0,-29][h.tax]+[-24,0,15][h.ration]+tally(11)*12+(h.feast>this.t?25:0):8
   h.loyalty=clamp(h.loyalty+clamp(want-h.loyalty,-8,5),0,100)
   if(!red&&!s[3])this.msg='Food exhausted · Open the council'
   if(h.loyalty>=65&&s[3])s[6]++
   if(h.loyalty<45)s[6]--
   s[6]=clamp(s[6],4,this.beds(red))
   h.delta=s.map((n,i)=>n-old[i])
  }
  this.staff()
  let goals=[this.count(14),this.count(3),this.count(8),this.soldiers.length>=7,this.count(9),this.keep.lv>1,this.estates.some(e=>e.owner===1),this.count(10),this.soldiers.some(u=>u.kind===2)]
  if(goals[this.tasks]){this.tasks++;this.earn([20,12,8,0,0,0,0,5]);this.msg='Decree fulfilled · +20 gold  +12 timber  +8 stone'}
 }
 trainingRate(kind,red=false){
  const barracks=this.count(8,red)
  if(!barracks)return 0
  const school=[9,10,11,13].includes(kind)?33:[1,7,8].includes(kind)?34:siegeRoles.has(kind)?36:0
  return barracks+(school?this.count(school,red):0)
 }
 produce(dt){
  for(let b of this.b)if(b.left){
   b.left=Math.max(0,b.left-dt)
   if(!b.left){
    this.staff();this.effect('dust',b,.66)
    if(!b.red)this.msg=names[b.k]+(b.active?' complete':' needs workers')
   }
  }
  for(let red of this.factions()){
   const h=this.side(red),q=h.queue[0]
   if(!q||!this.seat(red))continue
   const rate=this.trainingRate(q.kind,red)
   if(!rate)continue
   q.left-=dt*rate
   if(q.left>0)continue
   let b=this.b.find(b=>b.k===8&&b.active&&b.red===red)
   let m=troopGrid(this,red),p=at(free(m,{x:b.x,y:b.y+55},80)),u=this.unit(q.kind,p.x,p.y,red)
   if(h.crafts?.bows&&[1,7,8,10].includes(q.kind)){h.crafts.bows--;u.max+=20;u.hp+=20}
   if(h.crafts?.armor&&armoredInfantry.has(q.kind)){h.crafts.armor--;u.armor=true}
   let dir=red?-1:1,post=h.rally||{x:b.x+dir*96,y:b.y+42}
   this.issue(u,{x:post.x+dir*((u.id%4)-1.5)*30,y:post.y+((u.id%5)-2)*26,cmd:'move'})
   h.queue.shift()
   if(!red)this.msg=troopNames[u.kind]+' ready'
  }
 }
 record(text,lord){
  this.report.unshift({at:Math.floor(this.t),text,lord});this.report.length=Math.min(7,this.report.length)
 }
 get lateSurvival(){return this.config?.mode===2&&!this.config.mission&&this.wave>=12}
 // One paid upgrade in late Survival. Keep reserves for food, rebuilding
 // and timber purchases. Never buy an army or replace lost levels for free.
 expandSurvivalArmy(){
  const h=this.enemy,s=h.stock
  if(this.config?.mode!==2||this.config.mission||this.wave<12||this.raid||
     this.end||this.pending||this.truce>this.t||h.relief||h.expandedArmy||
     s[0]<1000||s[3]<60||this.count(8,true)!==2)return false
  const b=this.b.find(b=>b.red===true&&b.k===8&&b.lv===1&&b.active&&b.hp>0)
  if(!b)return false
  const cost=upgradeCost(b)
  if(s[1]-cost[1]<30||s[2]-cost[2]<28||!this.upgrade(b))return false
  h.expandedArmy=true
  return true
 }
 think(){
  let h=this.enemy,s=h.stock,home=this.foe
  const recovering=manageSupplies(this,true)
  let roster=this.b.filter(b=>b.red===true),reserve=this.u.filter(u=>u.red===true&&!u.raid&&!u.scout&&!(u.escortUntil>this.t))
  let have=k=>roster.filter(b=>b.k===k).length
  let threat=this.soldiers.filter(u=>(!this.config?.fog||u.exposed)&&dist(u,home)<620).sort((a,b)=>dist(a,home)-dist(b,home))[0]
  if(!threat&&!recovering)this.expandSurvivalArmy()
  let plan=[14,3,7,8,14,1,2,9,4,5,6,10,1,11,8,9,15,7,3,1,9,8,9,7]
  if(threat&&have(8))plan=[14,3,8,9,2,...plan.filter(k=>k!==9),9,9,9]
  plan=rivalPlan(this,plan)
  let k=plan.find((v,i)=>have(v)<=plan.slice(0,i).filter(a=>a===v).length)
  // A rebuilt barracks joins the back of the staffing queue. A full
  // Survival town can pay for a fourth cottage after its normal plan.
  if(k==null&&this.lateSurvival&&
     have(1)<4&&s[6]===this.beds(true)&&s[1]>=costs[1][1]+30&&s[3]>=60&&
     roster.some(b=>b.k===8&&!b.left&&!b.off&&!b.active))k=1
  if(!have(2))k=2
  if(!s[3]&&have(14)<4)k=14
  if(!recovering){
   h.ration=s[3]<18?0:1;h.tax=h.loyalty>83&&s[0]<55?2:1
   // Stop selling supplies and ease taxes when the war chest is full.
   const rich=this.lateSurvival&&s[0]>=1200
   if(rich)h.tax=0
   const hasMarket=this.count(7,true)
   if(hasMarket&&!rich&&s[3]>135){s[3]-=10;s[0]+=marketSell[3]}
   if(hasMarket&&!rich&&s[1]>145){s[1]-=10;s[0]+=marketSell[1]}
   if(hasMarket&&!rich&&s[2]>95){s[2]-=10;s[0]+=marketSell[2]}
   if(hasMarket&&s[1]<25&&s[0]>70){s[0]-=marketBuy[1];s[1]+=10}
   if(home.lv<3&&s[0]>75&&s[2]<56&&hasMarket){s[0]-=marketBuy[2];s[2]+=10}
   if(k!=null&&this.can(costs[k],true)){
    let sites={14:[[150,190],[-80,265]],3:[[223,-327]],7:[[-156,-150]],8:[[-267,112]],9:[[-378,-94],[-392,173],[-200,355]],15:[[-355,39]],2:[[305,-89]],1:[[23,-216]],4:[[319,240]],5:[[261,127]],6:[[139,310]],10:[[-240,-246]],11:[[95,-165]]}
    let options=sites[k]||[]
    for(let i=0;i<55;i++)options.push([Math.cos(i*2.4)*Math.sqrt(i+8)*69,Math.sin(i*2.4)*Math.sqrt(i+8)*63])
    let land=this.estates.find(e=>e.owner===-1)
    if(land&&k===9&&have(9)>0)options.unshift([land.x+141-home.x,land.y-home.y])
    for(let [dx,dy] of options)if(this.build(k,{x:home.x+dx,y:home.y+dy},null,true)){
     this.record('Building '+names[k].toLowerCase());break
    }
   }
   if(this.count(8,true)&&h.queue.length<2&&(this.t<78||home.lv>1||s[0]>60||threat)){
    let kind=this.config?rivalDrafts[this.lord][this.draft%5]:this.draft%5===4&&this.count(10,true)?2:this.draft%2
    if(this.train(kind,true)||this.train(0,true))this.draft++
   }
   if(!threat&&home.hp<home.max-60&&s[2]>36){s[2]-=5;home.hp=Math.min(home.max,home.hp+80)}
   if(this.t>100&&home.lv<3&&!(this.config?.mission&&this.difficulty===0)&&this.upgrade(home))this.record('Raised a '+ranks[home.lv-1].toLowerCase())
   if(home.lv===3&&this.t>162&&s[1]>42&&s[2]>27&&s[7]>12){
    let tower=roster.find(b=>b.k===9&&b.lv<3&&!b.left)
    if(tower)this.upgrade(tower)
   }
   if(this.count(9,true)>=2&&have(15)&&s[2]>28&&have(16)<2){
    let y=have(16)?1:-1
    this.build(16,{x:home.x-367,y:home.y+40+y*205},{x:home.x-356,y:home.y+40+y*50},true)
   }
  }
  if(this.truce>this.t)return
  const assault=assaultMissions.has(this.config?.mission)
  if(threat){
   for(let u of reserve)if(dist(u,threat)>145)this.issue(u,{x:threat.x,y:threat.y,cmd:'advance'})
   // Do not replace a defense order with an outbound raid on this turn.
   if(assault)return
  }else if(!recovering&&this.t>=this.scout&&reserve.length>=4){
   let i=this.wagon&&!this.wagon.done?1:this.estates.findIndex(e=>e.owner!==-1)
   const scouts=reserve.filter(u=>!siegeRoles.has(u.kind)).slice(0,2)
   if(i>=0&&scouts.length){
    let e=this.estates[i]
    for(let u of scouts){
     u.scout=true;this.issue(u,{x:e.x,y:e.y+35,cmd:'advance'})
    }
    this.record('Sent scouts to '+estateNames[i])
   }
   this.scout=this.t+115
  }
  if(!recovering&&this.t>=this.next&&this.mode===2&&this.raiding(true)){
   this.reinforceSiege(reserve)
  }
  if(!recovering&&this.t>=this.next&&!this.raiding(true)){
   // Scouts may have left since the roster was collected. Hard and
   // Brutal keep a small reserve from the soldiers already recruited.
   if(assault)reserve=reserve.filter(u=>!u.scout)
   const available=reserve.length-(assault?[0,0,0,3,5][this.difficulty]:0)
   if(available>=2){
    let n=Math.min(available,6+this.wave*4+(this.mode===1?4:0))
    let siege=reserve.filter(u=>u.kind===2).slice(0,Math.floor((1+this.wave)/2))
    let troops=siege.concat(reserve.filter(u=>u.kind!==2),reserve.filter(u=>u.kind===2&&!siege.includes(u))).slice(0,n)
    this.wave++;this.next=this.t+(this.config?[173,140,110,90,74][this.difficulty]:(this.mode===1?96:130))
    let i=this.lane
    for(let [j,u] of troops.entries()){
     let lane=this.wave>=3&&j%3===1?(i+1)%3:i
     this.sendRaid(u,lane,(j%3-1)*26)
    }
    if(!this.config?.fog){
     this.msg='Redspire marches · '+n+' troops via '+estateNames[i]
     this.record(this.msg,this.lord)
    }
    this.lane=[0,1,2].filter(l=>l!==i).sort((a,b)=>this.danger(a)-this.danger(b))[0]
   }else this.next=this.t+12
  }
 }
 // An isolated engine can hold the wave open far from the hall. At the
 // next muster, use existing reserves, without counting a second wave.
 reinforceSiege(reserve){
  const engines=this.raiders
  if(!engines.length||!engines.every(u=>siegeRoles.has(u.kind)))return
  for(const u of engines)if(!u.aim&&!u.jobs.length&&!u.path.length)this.sendRaid(u,this.lane)
  const guards=reserve.filter(u=>!siegeRoles.has(u.kind)).slice(0,4)
  for(const u of guards)this.sendRaid(u,this.lane)
  this.next=this.t+35
 }
 sendRaid(u,lane,offset=0){
  u.raid=true;u.scout=false
  let append=false
  for(let j=field.channels.length-1;j>=0;j--){
   let y=field.channels[j][lane],x=field.stream(y,j)
   if(u.x<x-145)continue
   this.issue(u,{x:x+145,y:y+offset,cmd:'advance'},append)
   this.issue(u,{x:x-157,y:y+offset,cmd:'advance'},true)
   append=true
  }
  this.issue(u,{x:this.keep.x,y:this.keep.y,cmd:'advance',focus:this.config?.fog&&!this.keep.exposed?0:this.keep.id},append)
 }
 danger(i){
  let e=this.estates[i]
  return this.soldiers.filter(u=>(!this.config?.fog||u.exposed)&&dist(u,e)<410).length+3*this.b.filter(b=>!b.red&&(!this.config?.fog||b.exposed)&&!isSeat(b)&&fortRange(b)>0&&dist(b,e)<480).length
 }
 capture(dt){
  if(this.truce>this.t)return
  for(let [i,e] of this.estates.entries()){
   let blue=0,red=0,captor
   for(let u of this.u)if(u.hp>0&&dist(u,e)<118&&!siegeRoles.has(u.kind)){
    if(u.red){
     red++
     if(!captor||dist(u,e)<dist(captor,e)||dist(u,e)===dist(captor,e)&&u.id<captor.id)captor=u
    }else blue++
   }
   let sign=blue&&!red?1:red&&!blue?-1:0
   if(!sign)continue
   e.meter=clamp(e.meter+sign*dt*(.15+.045*Math.min(4,blue+red)),-1,1)
   if(e.owner*e.meter<0){e.owner=0;delete e.lord}
   if(Math.abs(e.meter)===1&&e.owner!==sign){
    e.owner=sign;e.lord=captor?.red;this.msg=estateNames[i]+(sign===1?' secured':' taken by Redspire')
    this.record(this.msg,sign===1?undefined:e.lord===true?this.lord:this.side(e.lord).lord)
   }
  }
 }
 leavePost(u){
  u.post=0;u.garrison=0;u.aim=0
  const grid=troopGrid(this,u.red)
  if(grid[cell(u.x,u.y)])Object.assign(u,at(free(grid,u)))
  this.arrive(u)
 }
 hit(a,b,damage,kind,wait){
  if(this.truce>this.t||kind===0&&b.garrison)return
  a.wait=wait;a.swing=.28
  let target=position(a,b)
  const seen=!this.config?.fog||(!a.red||a.exposed)&&(!b.red||b.exposed)
  if(seen){
   if(typeof combatSound==='function')combatSound(kind,a,target)
   if(kind)this.effect(kind===2?'rock':'arrow',{x:a.x,y:a.y-(a.k!=null?53:17)},kind===2?.66:.24,{x:target.x,y:target.y-12})
   else this.effect('cut',target,.24)
  }
  b.hp-=damage*(b.garrison?.5:1)*(b.cover>this.t&&kind===1?.5:1)*(b.climbed>this.t?2:1)
  if(b.k!=null&&a.kind!=null){
   for(let u of this.u)if(u.red===b.red&&u.cmd==='guard'&&dist(u,b)<315&&dist(u,a)<450){
    u.retaliate=a.id;u.alertUntil=this.t+5
   }
  }else if(b.kind!=null&&b.cmd==='guard'){
   b.retaliate=a.id;b.alertUntil=this.t+5
  }
  if(b.hp<=0){
   // Later attackers in this same step must see the breach immediately.
   if(b.k!=null)for(const u of this.u)if(u.post===b.id)this.leavePost(u)
   if(seen)this.effect('dust',target,.65)
   if(b.red&&b.kind!=null){this.kills++;this.stock[0]+=3}
   if([2,6,14].includes(b.k))supplyAlarm(this,b.red,b,b.k===2?1:3)
   if(b.k===0)this.end='Fallen'
   if(b.k===12&&!this.b.some(o=>o!==b&&o.k===12&&o.hp>0)){
    if(!this.config||this.goal==='endless')this.end='Victory'
    else this.conquered=true
   }
   if(b.k!=null)this.msg=(b.red?'Enemy ':'Your ')+names[b.k].toLowerCase()+' destroyed'
  }
 }
 strike(u,target,range=types[u.kind][1]){
  const damage=damageFor(u,target)*(!u.red&&this.boons.includes(1)?1.3:1)
  const shot=u.kind===2||u.kind===19?2:range>=75?1:0
  this.hit(u,target,damage,shot,types[u.kind][3])
 }
 walkTo(u,dest,m,dt){
  let goal=cell(dest.x,dest.y)
  const peace=this.truce>this.t
  if(!u.plan||!!u.plan.peace!==peace||u.plan.rev!==this.rev||u.plan.goal!==goal&&this.t>=u.plan.after){
   u.plan={rev:this.rev,goal,after:this.t+.45}
   let end=dest
   if(peace){
    u.plan.peace=true
    if(m[goal])end=at(free(m,dest,80))
   }
   u.path=path(m,u,end)
  }
  // Several soldiers can reach the same corner together. Let each clear it
  // when the next segment is visible, without requiring identical positions.
  if(u.path.length>1&&dist(u,u.path[0])<17&&clearLine(m,u,u.path[1]))u.path.shift()
  let p=u.path[0]
  if(!p){
   // A garrison may have been walled in after the march was ordered.
   if(u.raid&&dist(u,dest)>80){u.raid=false;u.jobs=[];this.arrive(u)}
   return
  }
  let theta=Math.atan2(p.y-u.y,p.x-u.x)
  let pace=u.aim||u.cmd==='guard'?marchSpeeds[u.kind]:u.pace
  let speed=Math.min(pace||marchSpeeds[u.kind],(u.speed||0)+dt*320)
  let step=Math.min(dist(u,p),dt*speed)
  u.speed=speed
  let x=u.x+Math.cos(theta)*step,y=u.y+Math.sin(theta)*step
  // Ease into the assigned lane while crossing a clear deck. Keep total
  // distance per tick bounded by the shared pace, including sideways motion.
  if(dest.entry!=null&&u.path.length===1&&Math.abs(dest.x-u.x)>40&&Math.abs(dest.y-u.y)<45){
   let lateral=clamp((dest.y-u.y)*.22,-step*.55,step*.55)
   let forward=Math.sqrt(Math.max(0,step*step-lateral*lateral))
   x=u.x+Math.sign(dest.x-u.x)*forward;y=u.y+lateral
  }
  let obstacle=m[cell(x,y)]
  if(obstacle&&!m[cell(u.x,u.y)]){
   if(obstacle>1){
    let wall=this.b.find(b=>b.id===obstacle-1)
    if(wall&&wall.hp>0&&u.wait<=0)this.strike(u,wall)
   }else u.plan=null
   return
  }
  if(Math.abs(x-u.x)>.1)u.face=x>u.x?1:-1
  u.dir=theta;u.walk=true;u.stride+=step;u.x=x;u.y=y
  if(dist(u,p)<1)u.path.shift()
 }
 fight(dt){
  if(this.allies&&this.repelled==null)this.repelled=Math.max(0,this.wave-Number(this.raid))
  const attacks=this.raid?new Set(this.raiders.map(u=>u.red)):null
  const peace=this.truce>this.t
  const fog=this.config?.fog
  let armies=[this.soldiers,this.u.filter(u=>u.red)]
  let byId=new Map([...this.u,...this.b].map(b=>[b.id,b]))
  // Resolve arrivals before any tower or soldier chooses a target.
  let reservations
  for(const u of this.u)if(u.hp>0&&(u.post||u.garrison)){
   const fort=byId.get(u.post)
   if(!fort?.active||fort.hp<=0||fort.red!==u.red||!postSlots(fort)||!postArcher(u)||
      u.garrison&&u.garrison!==u.post)this.leavePost(u)
   else {
    reservations??=new Map()
    const used=reservations.get(fort.id)||0
    if(used>=postSlots(fort)){this.leavePost(u);continue}
    reservations.set(fort.id,used+1)
    if(u.garrison||edge(u,fort)<38){u.cmd='hold';u.garrison=fort.id}
   }
  }
  for(let b of this.b){
   if(!b.active||b.hp<=0||!defenses[b.k]?.range)continue
   b.wait-=dt
   if(peace||b.wait>0)continue
   let nearest=fortRange(b),target
   for(let v of armies[+!b.red]){
    let d=dist(b,v)
    if(d<nearest&&v.hp>0&&(!fog||v.exposed)){target=v;nearest=d}
   }
   if(target)this.hit(b,target,fortDamage(b)*armorFactor(target),1,1.05)
  }
  for(let u of this.u){
   if(u.hp<=0)continue
   if(!u.walk)u.speed=0
   u.wait-=dt;u.swing=(u.swing||0)-dt;u.walk=false;u.scan-=dt
   let {red,kind}=u,range=types[kind][1],m=troopGrid(this,red)
   if(u.garrison)range+=74
   const melee=range<75
   let focus=byId.get(u.focus)
   if(u.focus&&(!focus||focus.hp<=0)){
    u.focus=0;u.aim=0
    if(u.cmd==='attack')this.arrive(u)
    focus=null
   }
   let target=byId.get(u.aim)
   if(peace){
    target=null;u.aim=0;u.scan=0
   }else if(u.scan<=0||target&&(target.hp<=0||melee&&target.garrison)){
    u.scan=.21+u.id%5*.017;target=null
    let best=u.cmd==='move'?0:u.cmd==='hold'?range:melee?149:range+32
    if(u.cmd!=='attack'){
     for(let v of armies[+!red]){
      if(v.hp<=0||fog&&!v.exposed||melee&&v.garrison)continue
      if(Math.abs(u.x-v.x)>best||Math.abs(u.y-v.y)>best)continue
      let d=dist(u,v)
      if(d<=best&&(!melee||clearLine(m,u,v))){best=d;target=v}
     }
     if((!target||siegeRoles.get(kind)==='breach')&&['advance','guard','hold'].includes(u.cmd)){
      // Only walk the extra distance when no troop is already in reach.
      let near=u.cmd==='advance'&&(!target||best>range)?range+30:range
      for(let b of this.b)if(!!b.red!==!!red&&b.hp>0&&(!fog||b.exposed)){
       let d=edge(u,b)
       if(d<=near){target=b;near=d}
      }
     }
    }
    if(!target&&u.cmd==='guard'&&u.alertUntil>this.t&&(!fog||byId.get(u.retaliate)?.exposed))target=byId.get(u.retaliate)
    if(!target&&focus&&!u.via&&u.jobs.length===0)target=focus
    u.aim=target?.id||0
   }
   if(!peace&&u.cmd==='attack')target=u.via?null:focus
   // Keep the original focus for pursuit after a breach or withdrawal.
   // A melee attack or retaliation can only reach the supporting structure.
   if(melee&&target?.garrison){
    target=byId.get(target.garrison)
    if(fog&&!target?.exposed)target=null
    u.aim=target?.id||0
   }else if(melee&&target&&u.cmd==='attack')u.aim=target.id
   if(target&&target.hp<=0)target=null
   let marker=u.via?.[0]
   let dest=target?position(u,target):marker||u.home
   let reach=target?edge(u,target):Infinity
   if(target&&reach<=range&&target.hp>0){
    if(Math.abs(dest.x-u.x)>1)u.face=dest.x>u.x?1:-1
    if(u.wait<=0)this.strike(u,target,range)
   }else if(u.cmd!=='hold'){
    if(!target&&(dist(u,dest)<(marker?29:10)||u.plan&&u.plan.rev===this.rev&&u.plan.goal===cell(dest.x,dest.y)&&!u.path.length&&dist(u,dest)<85)){
     if(marker){
      // Admit the next soldier when this file is clear. Check actual position
      // so changing orders or losing a unit cannot strand the rest of the file.
      if(marker.direction&&armies[+!!red].some(v=>{
       let deck=v.via?.[0]
       return deck?.entry===marker.x&&deck.y===marker.y&&v.hp>0&&!v.aim&&
        Math.abs(v.x-marker.x)<45&&Math.abs(v.y-marker.y)<36
      }))continue
      u.via.shift();if(!u.via.length)u.via=null
      u.plan=null;u.path=[];u.scan=0
     }else if(u.cmd!=='guard')this.arrive(u)
    }else if(dist(u,dest)>6)this.walkTo(u,dest,m,dt)
   }
  }
  for(let army of armies)for(let i=0;i<army.length;i++){
   let u=army[i]
   if(u.garrison)continue
   const m=troopGrid(this,u.red)
   for(let j=0;j<i;j++){
    let v=army[j]
    if(v.garrison)continue
    let dx=u.x-v.x,dy=u.y-v.y,r=dx*dx+dy*dy
    if(r>=529)continue
    if(!r){dx=1;r=1}
    let f=Math.min(2,(23/Math.sqrt(r)-1)*dt*4)
    for(let [a,s] of [[u,1],[v,-1]]){
     let x=a.x+dx*f*s,y=a.y+dy*f*s
     if(!m[cell(x,y)]){a.x=x;a.y=y}
    }
   }
  }
  this.u=this.u.filter(u=>u.hp>0)
  if(!this.end&&this.b.some(b=>b.hp<=0)){
   if(this.config&&this.b.some(b=>b.k===12&&b.hp<=0)){
    let out=this.b.filter(b=>b.k===12&&b.hp<=0).map(b=>b.red)
    this.b=this.b.filter(b=>!out.includes(b.red))
    this.u=this.u.filter(u=>!out.includes(u.red))
    if(out.includes(true)&&this.foe)this.next=this.side(this.foe.red).next
   }
   this.b=this.b.filter(b=>b.hp>0);this.rev++
   for(let red of this.factions())this.side(red).stock[6]=Math.min(this.side(red).stock[6],this.beds(red))
   this.staff()
  }
  if(attacks&&!this.end)for(const id of attacks)if(!this.raiding(id)){
   const h=id===true?this:this.side(id)
   h.next=Math.max(h.next,this.t+35)
   if(this.defenseTarget)this.regroupBy=this.t+35
   if(this.allies)this.repelled=(this.repelled||0)+1
   this.earn([35,25,15,15,0,0,0,12]);this.msg='Raid repelled · Supplies recovered'
   if(this.mode===0&&this.wave===4)this.end='Victory'
   else if(this.boons.length<3)this.pending=true
  }
 }
 arrive(u){
  u.via=null
  if(u.facing)u.face=Math.sign(u.facing)
  if(u.jobs.length)this.assign(u,u.jobs.shift())
  else if(u.patrol){let p=u.patrol.shift();u.patrol.push(p);this.assign(u,{...p,cmd:'advance'})}
  else {
   // Preserve the ordered slot after a crossing, even if another unit nudged
   // this soldier just before the final step.
   if(!u.inRank||dist(u,u.home)>10)u.home={x:u.x,y:u.y}
   u.inRank=false;u.cmd='guard';u.plan=null;u.path=[];u.focus=0;u.scan=0
  }
 }
 barrage(p,onDamage){
  if(this.truce>this.t||this.volley>this.t||!this.spend([0,0,0,0,0,0,0,15]))return false
  this.volley=this.t+35;this.effect('volley',p,1.2)
  for(let i=0;i<26;i++){
   let x=p.x+Math.sin(i*7)*i*4,y=p.y+Math.cos(i*7)*i*4
   this.effect('arrow',{x:x-180,y:y-300},.4+i*.022,{x,y})
  }
  for(let u of this.u)if(u.red&&u.hp>1&&dist(u,p)<=110){
   u.hp=Math.max(1,u.hp-70)
   onDamage?.(u)
  }
  return true
 }
 tick(dt){
  if(this.end||this.pending)return
  let prev=this.t;this.t+=dt
  this.produce(dt);advanceFreight(this,dt)
  if(Math.floor(prev*3)!==Math.floor(this.t*3))reveal(this)
  if(Math.floor(prev/6)!==Math.floor(this.t/6))this.harvest()
  if(this.allies)for(let id of Object.keys(this.allies))planAlly(this,+id)
  if(this.seat(true)&&this.t>=this.thinkAt){this.thinkAt=this.t+(this.config?[8,6,4,3,2][this.difficulty]:(this.mode===1?3:5));this.think()}
  this.capture(dt);this.fight(dt)
  if(Math.floor(prev)!==Math.floor(this.t)){support(this);refreshPatrols(this)}
  if(this.config)checkBattle(this,dt)
  for(let f of this.fx)f.life-=dt
  this.fx=this.fx.filter(f=>f.life>0)
 }
}
const upgradeCost=b=>isSeat(b)?[32*b.lv,38*b.lv,28*b.lv,0,0,0,0,10*b.lv]:[25*b.lv,22*b.lv,14*b.lv,0,0,0,0,8*b.lv]
