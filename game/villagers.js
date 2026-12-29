'use strict'
// Match each traveling worker to the same bench, outfit and goods on both legs.
// Use the painted people from the existing atlas, with articulated limbs
// and tools in hand. All coordinates below are in field units at zoom 1.
const villageArt=(()=>{
 const tiles=new Map()
 // Procedural source used by tools/bake-workers.cjs and pose tests.
 const frames=new Map()
 const ink='#321f18'
 function tile(key,draw,cache=tiles){
  if(!cache.has(key)){
   // In play, only small reusable props go into this cache.
   if(cache.size>=288)cache.delete(cache.keys().next().value)
   const size=cache===frames&&graphics.resolution===0?80:128
   cache.set(key,textureCanvas(size,p=>{
    p.scale(size/64,size/64);p.translate(28,52)
    p.lineJoin=p.lineCap='round'
    draw(p)
   }))
  }
  return cache.get(key)
 }
 function shape(p,d,color,border=ink,width=.48){
  const path=new Path2D(d)
  p.fillStyle=color;p.fill(path)
  if(border){p.strokeStyle=border;p.lineWidth=width;p.stroke(path)}
 }
 function dot(p,x,y,w,h,fill,edge=ink){
  p.beginPath();p.ellipse(x,y,w,h,0,0,tau)
  p.fillStyle=fill;p.fill()
  if(edge){p.strokeStyle=edge;p.lineWidth=.42;p.stroke()}
 }
 function stroke(p,x,y,X,Y,color,w){
  p.strokeStyle=color;p.lineWidth=w;p.beginPath();p.moveTo(x,y);p.lineTo(X,Y);p.stroke()
 }
 function gradient(p,y,h,light,dark){
  const v=p.createLinearGradient(0,y,0,y+h)
  v.addColorStop(0,light);v.addColorStop(1,dark)
  return v
 }
 function limb(p,x,y,X,Y,w,cloth,light){
  stroke(p,x,y,X,Y,ink,w+.75);stroke(p,x,y,X,Y,cloth,w)
  stroke(p,x-.32,y-.6,X-.48,Y-.52,light,w*.48)
  stroke(p,x-.55,y-w*.32,X-.6,Y-w*.28,'#ffeab747',w*.19)
 }
 function timber(p,x,y,w){
  p.save();p.translate(x,y)
  limb(p,0,0,w,0,3.6,'#6c3a1a','#ae6a33')
  stroke(p,2,-1,w-2,-.7,'#e5b872',.36)
  stroke(p,3,.3,w-3,.6,'#42230c',.36)
  dot(p,w,0,1.4,1.9,'#f2c483');dot(p,w,.1,.7,1.1,'#aa6532',null)
  p.restore()
 }
 function load(p,kind,x,y){
  p.save();p.translate(x,y)
  if(kind==='steel'){
   for(let [x,y] of [[-4,1],[3,1],[0,-2]]){
    p.save();p.translate(x,y)
    shape(p,'M-4 2L-3-1 2-2 4 1Z',gradient(p,-2,4,'#e9eaf0','#4a4e58'))
    p.restore()
   }
  }else if(kind==='logs'){
   timber(p,-9,1,18);timber(p,-7,-1,16);timber(p,-6,-3.6,14)
   for(let i of [-5,4])limb(p,i,-5,i+.6,2.7,1,'#79562c','#edd195')
  }else if(kind==='ore'){
   for(let i of [-4,2,0]){
    p.save();p.translate(i,i?-1:-4)
    shape(p,'M-4 0L-3-3 1-4 4-2 3 2-2 2Z',gradient(p,-4,6,'#e4decb','#484654'))
    shape(p,'M-4 0L-1-2 1-1 3 2-2 2Z','#787782',null);p.restore()
   }
   limb(p,-7,2,7,2,2.1,'#4d2c20','#b57740')
  }else if(kind==='wheat'){
   for(let i=-4;i<=4;i++){
    stroke(p,5,i*.44,-6,i*.95,'#e2b25a',.92)
    dot(p,-6,i*.95,2,.74,i%2?'#d99026':'#ffdb69','#805228')
   }
   limb(p,1,-2.8,.6,2.8,1,'#68412a','#b07b37')
  }else if(kind==='crate'){
   shape(p,'M-7-5H7V4H-7Z',gradient(p,-5,9,'#c28d52','#693e25'))
   for(let v of [-4,-1.5,1,3.6])stroke(p,-6.5,v,6.5,v,'#492918',.45)
   for(let i of [-5.7,5.7])limb(p,i,-5,i,4,1,'#604023','#d9af6e')
   limb(p,-5,3,5,-4,1.2,'#7e512c','#d9ad67')
  }else if(kind==='sack'){
   shape(p,'M-5 3Q-7-1-2-6L-3-9 3-8 2-6Q9 3 4 4Q0 5-5 3Z',gradient(p,-7,12,'#ffedb6','#986331'))
   stroke(p,-1,-4,-3,1,'#fff2c2',.92);stroke(p,-2,-6,2,-6,ink,1)
  }else{
   for(let i=0;i<7;i++){
    const x=i<4?i*3.2-5:(i-5)*3,y=i<4?-2:-4
    if(kind==='bread')dot(p,x,y,2.5,1.6,'#e0a04b')
    else dot(p,x,y,1.86,1.85,i%3?'#c72c12':'#99ab2a')
    dot(p,x-.5,y-.75,.7,.5,'#ffe993',null)
   }
   shape(p,'M-7-2H7L5 3Q0 5-5 3Z',gradient(p,-2,6,'#e6ad4c','#834b24'))
   for(let i=-5;i<=5;i+=2)stroke(p,i,-1,i*.78,2.6,'#5d311d',.55)
   for(let y of [-1.7,.2,2])stroke(p,y-5,y,5-y*.36,y,'#ffe096',.62)
  }
  p.restore()
 }
 // Atlas coordinates and pivots for the near and far limbs. Rotate rigid
 // pieces about the joint, only fitting length along the bone.
 const sleeve=[15,125,80,99,112,'M82 109Q100 82 111 67Q126 55 141 69Q154 83 125 117L115 129Q108 117 82 109Z']
 const forearm=[15,98,117,87,174,'M91 101Q110 101 111 117L97 161Q107 178 97 186L79 185 71 172 78 159Q75 124 91 101Z']
 const fist=[12,112,125,150,142,'M102 131Q111 118 122 119L139 131Q155 125 164 141L153 156Q146 159 131 146Z']
 const thigh=[12,150,193,178,239,'M127 183L177 177Q204 215 200 238L167 252 155 237 124 203Z']
 const boot=[12,182,246,203,283,'M168 248L199 235 206 249 201 253 215 281 194 291 190 271Z']
 const shoe=[12,204,282,237,281,'M187 279L206 265 216 279Q231 279 240 271L249 276Q242 292 218 296L199 305 192 290Z']
 function segment(p,part,x,y,X,Y,width=1){
  const [i,a,b,A,B,clip]=part
  p.save();p.translate(x,y)
  p.rotate(Math.atan2(Y-y,X-x));p.scale(Math.hypot(Y-y,X-x)/Math.hypot(A-a,B-b),width/8)
  p.rotate(-Math.atan2(B-b,A-a));p.translate(-a,-b)
  p.clip(new Path2D(clip));p.drawImage(sheets.people[i],0,0);p.restore()
 }
 function leg(p,side,step,walk,sink,dress){
  // A linear contact half-cycle, then a smooth lifted recovery.
  const u=(step+(side>0?.5:0))%1,up=walk&&u>.5?Math.sin((u-.5)*tau):0
  const foot=walk?(u<.5?6-24*u:-6*Math.cos((u-.5)*tau)):side*4
  const heel=-2.4-3.6*up
  const hip=side*1.6,knee=(hip+foot)/2+1.6+up*2.7+sink*.86
  const kneeY=-8.6+sink*.55-2.7*up
  segment(p,thigh,hip,-15+sink,knee,kneeY,dress?.74:1)
  segment(p,boot,knee,kneeY-.45,foot,heel,dress?.8:1)
  segment(p,shoe,foot,heel,foot+(dress?3.35:4.2),heel+1.4*up,dress?.85:1)
 }
 // Clip along the belt and the apron, excluding the arms, old loads and legs.
 const bodies=[
  [12,147,180,'M96 136L112 80 130 52 112 36 189 0 223 20 188 77 178 118 186 183 148 185 122 206 69 205 68 176Z'],
  [13,147,155,'M98 87L103 0H200L165 54 179 84 166 103 154 148 117 162 120 121Z'],
  [15,157,181,'M112 97L107 65 122 0H220L188 69 195 87 187 151 214 194 135 211 134 192 103 191 117 147Z']
 ]
 function torso(outfit){
  return tile('body'+outfit,p=>{
   const [i,x,y,clip]=bodies[outfit]
   p.scale(.125,.125);p.translate(-x,-y)
   p.clip(new Path2D(clip));p.drawImage(sheets.people[i],0,0)
   if(!outfit){
    // Fill the part of the vest originally hidden by the painted hand.
    shape(p,'M91 111L126 103 154 123 166 141 154 163 111 139Z',gradient(p,108,52,'#7a4521','#321c10'))
    limb(p,129,157,161,121,8,'#885428','#e2ba77')
    stroke(p,119,132,137,139,'#a27447',2.5)
   }
  })
 }
 function arm(p,x,y,hx,hy,side){
  // Two joined segments, solving the elbow backwards from the grip.
  const dx=hx-x,dy=hy-y,d=Math.max(.01,Math.hypot(dx,dy))
  const bend=Math.sqrt(Math.max(0,8.2*8.2-d*d*.25))*(side<0?.52:1)
  const ex=(x+hx)*.5-dy/d*bend,ey=(y+hy)*.5+dx/d*bend
  const section=dx<0?forearm:fist
  // A single cut cuff overlaps the forearm even under a raised tool.
  segment(p,section,ex,ey,hx,hy,side<0?.89:1)
  segment(p,sleeve,x,y,ex,ey,side<0?.87:1)
 }
 function tool(p,job,x,y,angle){
  p.save();p.translate(x,y);p.rotate(angle)
  const metal=gradient(p,-3,6,'#f5f1e4','#48505c')
  limb(p,-5,0,12,0,1.5,'#633419','#d39150')
  if(job==='axe')shape(p,'M10-2L14-2 17 3Q14 5 9 5L11 1Z',metal)
  else if(job==='pick')shape(p,'M10-7Q17 0 10 6L11 1 10-1 12-2Z',metal)
  else shape(p,'M10-3H15V3H10Z',metal)
  stroke(p,11,-1,14,-1,'#fff9d4',.65)
  p.restore()
 }
 const strikes=['axe','hammer','pick','build']
 function body(p,job,action,u){
  const swing=strikes.includes(job),dress=['fruit','bread'].includes(job)
  const outfit=swing?2:dress?1:0
  const walking=action==='walk'||action==='carry'||action==='push'
  const cycle=walking?Math.sin(tau*u):0
  const hauling=action==='carry'||action==='lift'||action==='lower'
  const working=action==='work'
  const ease=t=>t*t*(3-2*t)
  const reach=working?Math.sin(u*Math.PI)**2:0
  const impact=working&&swing?ease(clamp((u-.32)/.21,0,1))-ease(clamp((u-.58)/.42,0,1)):0
  const raise=working&&swing?ease(clamp(u/.32,0,1))-ease(clamp((u-.32)/.21,0,1)):0
  const bend=action==='lift'?1-ease(u):action==='lower'?ease(u):action==='stoop'?ease(u):action==='rise'?1-ease(u):0
  const effort=swing?impact:reach
  const sink=4.5*bend+2.3*effort+.8*Math.abs(cycle)
  const lean=.57*bend+.38*effort-.15*raise+(action==='push'||action==='brace'?.24:hauling?-.06:walking?.09:0)
  const waist=-15+sink
  leg(p,-1,u,walking,sink,dress);leg(p,1,u,walking,sink,dress)
  if(dress){
   p.save();p.translate(0,waist);p.scale(1,(14-sink)/14);p.transform(1,0,-.1*cycle,1,0,0)
   shape(p,'M-3-3L4-3Q5 5 9 11Q-2 15-11 11Z',gradient(p,-3,16,'#6b201b','#b73521'))
   for(let i=-3;i<3;i++)stroke(p,i,-1,i*2.6,11,i%2?'#731608':'#e05832',.9)
   shape(p,'M0-3L4-3 7 7 3 8Z','#f3dfb6');p.restore()
  }
  const shoulder=outfit===1?10.2:12.4
  const sx=Math.sin(lean)*shoulder,sy=waist-Math.cos(lean)*shoulder
  let hx=3+cycle*6,hy=sy+14-Math.abs(cycle)*1.9,angle=0
  if(working&&swing){
   hx=9+2*impact-2*raise;hy=-24-7*raise+9*impact
   angle=-.79-.98*raise+1.1*impact
  }else if(working){
   hx=7+12*reach;hy=-15+7*reach
  }else if(hauling){
   hx=9+6*bend;hy=-16+12*bend+Math.abs(cycle)*.5
  }else if(action==='push'||action==='brace'){
   hx=14;hy=-14
  }else if(bend){
   hx+=12*bend;hy=-13+9*bend
  }
  const free=!working&&!hauling&&action!=='push'&&action!=='brace'
  const farX=free?4-cycle*6:hx+(swing&&working?4*Math.cos(angle):3)
  arm(p,sx+2,sy,farX,hy+(working&&swing?4*Math.sin(angle):-1),-1)
  p.save();p.translate(0,waist);p.rotate(lean)
  p.drawImage(torso(outfit),-28,-52,64,64);p.restore()
  if(hauling)load(p,yardLoad(job),hx+1,hy-2.5)
  if(working&&swing)tool(p,job,hx,hy,angle)
  if(working&&!swing){
   // Lift individual produce to the basket between reaches.
   if(job==='wheat'){
    stroke(p,hx,hy,hx+4,hy-3,'#7a4b21',1.4)
    shape(p,'M'+(hx+3)+' '+(hy-3)+'q7 -2 5 5q0 -4 -5 -3Z','#e2e5dc')
   }else if(u>.46&&u<.94)dot(p,hx+1,hy-1,1.9,1.7,job==='fruit'?'#e2471a':'#e5c183')
  }
  arm(p,sx-2,sy,hx,hy,1)
 }
 function pose(job,action,u){
  // Share a bounded set of animation frames across all matching jobs.
  const n=action==='work'?24:action==='walk'||action==='carry'||action==='push'?16:9
  const i=clamp(Math.floor(u*n),0,n-1)
  const family=(job==='bread'||job==='fruit')?'fruit':strikes.includes(job)?'axe':'crate'
  const key=['walk','rise','stoop','push','brace'].includes(action)?family:job
  // Lifting and setting down traverse the same poses in opposite order.
  const phase=action==='rise'||action==='lift'?n-1-i:i
  const clip=action==='rise'?'stoop':action==='lift'?'lower':action
  if(clip==='brace')return {id:key+'/brace0',clip,progress:0}
  return {id:key+'/'+clip+phase,clip,progress:phase/(clip==='work'||n===9?n-1:n)}
 }
 return {tile,shape,stroke,limb,dot,load,gradient,timber,
  key:(job,action,u)=>pose(job,action,u).id,
  frame(job,action,u){
   const {id,clip,progress}=pose(job,action,u)
   return tile((graphics.resolution===0?'small/':'')+id,p=>body(p,job,clip,progress),frames)
  }}
})()

function yardLoad(job){
 return ({axe:'logs',pick:'ore',hammer:'steel'})[job]||job
}
function yardJob(k){
 if(k===2||k===23)return 'axe'
 if(k===3||k===22)return 'pick'
 if([10,24,35,36].includes(k))return 'hammer'
 if(k===4||k===19)return 'wheat'
 if([5,17,42].includes(k))return 'sack'
 if(k===6||k===21)return 'bread'
 if([7,14,31].includes(k))return 'fruit'
 if(k===25)return 'logs'
 return 'crate'
}
function workstation(job){
 const {tile,dot,limb,shape,timber,load,stroke,gradient}=villageArt
 return tile('bench'+job,p=>{
  if(job==='axe'){
   shape(p,'M-5 0L-4-6H4L6 0Z','#724124')
   for(let i=-3;i<=4;i+=1.8)stroke(p,i,-5,i*1.28,-.5,'#c18a51',.63)
   dot(p,0,-6,4.6,1.75,'#e6b57b');timber(p,-5,-7.6,11)
  }else if(job==='hammer'){
   shape(p,'M-6 0L-3-5-9-9H7L5-6H2L4-2 7 0Z',gradient(p,-9,9,'#868c99','#1f2130'))
   stroke(p,-7,-9,6,-9,'#e0e3de',.7);limb(p,-5,-10,4,-10,1.3,'#ed5019','#ffce5a')
  }else if(job==='build'){
   timber(p,-8,-2,16);timber(p,-7,-5.6,13)
  }else if(job==='pick'){
   load(p,'ore',0,-3);load(p,'ore',5,-2)
  }else if(job==='wheat'){
   for(let j=-6;j<=6;j++){
    const y=-8-4*Math.sin(j*23)**2
    stroke(p,j,0,j*1.3,y,'#b59438',1)
    dot(p,j*1.3,y,.95,2.7,j%2?'#ffda69':'#e1a034','#87552b')
   }
  }else load(p,job,0,-3.6)
 })
}
// One bench per staffed slot. Keep tools at the bench while its worker is
// away, even when the shipment has left the camera or is hidden by fog.
const awayFromBench=new Set(),workplaces=new Map()
function markDepartures(){
 awayFromBench.clear();workplaces.clear()
 for(const group of [g.carts,g.haulers])if(group)for(const trip of group){
  awayFromBench.add(trip.source*4+(trip.slot??0))
 }
}
// Pose the last steps in front of the painted building, while leaving the
// navigation cells used by escorts and raids unchanged.
function benchPoint(b,i){
 if(labor[b.k]===1)return {x:b.x+33,y:b.y+36}
 return i?{x:b.x+14,y:b.y+52}:{x:b.x+43,y:b.y+21}
}
function yardPose(b,i,clock){
 const job=b.left?'build':yardJob(b.k)
 const side=labor[b.k]>1?(i?-1:1):b.id%2?1:-1
 const bay=!b.left&&deliveryJobs.has(b.k)?benchPoint(b,i):null
 const x=bay?.x??b.x+side*24,y=bay?.y??b.y+(b.left?27:sizes[b.k]*.23)+i*9
 const tempo=.94+(b.id*5+i*3)%7*.018
 const t=(clock*tempo+b.id*1.79+i*.53)%1.16
 let action='work',u=graphics.reduced?.16:t/1.16
 // Pick up at the end of the harvest beat, without moving the feet.
 if(bay&&!graphics.reduced&&i===(b.nextPorter||0)&&g.t%6>=5.35){
  const lift=(g.t%6-5.35)/.65
  action=lift<.38?'stoop':'lift';u=action==='stoop'?lift/.38:(lift-.38)/.62
 }
 return {job,x,y,face:side,action,u,bench:x+side*22,side}
}
// Trimmed frames preserve the original foot pivot (56,104) at 2×.
// Project the same pose from a single half-resolution alpha sheet.
let workerShade
function paintVillager(x,y,face,job,action,u){
 const [sx,sy,w,h,l,t]=workerFrames[villageArt.key(job,action,u)]
 const dx=l/2-28,dy=t/2-52
 shadow(x,y,16)
 if(graphics.shadows&&Z>.62){
  if(!workerShade){
   workerShade=document.createElement('canvas')
   workerShade.width=sheets.workers.width/2;workerShade.height=sheets.workers.height/2
   const p=workerShade.getContext('2d')
   p.drawImage(sheets.workers,0,0,workerShade.width,workerShade.height)
   p.globalCompositeOperation='source-in'
   p.fillStyle='#111527';p.fillRect(0,0,workerShade.width,workerShade.height)
  }
  c.save();c.translate(x,y);c.transform(face,0,-.48,-.22,0,0)
  c.globalAlpha=.26;c.drawImage(workerShade,sx/2,sy/2,w/2,h/2,dx,dy,w/2,h/2);c.restore()
 }
 c.save();c.translate(x,y);c.scale(face,1)
 c.drawImage(sheets.workers,sx,sy,w,h,dx,dy,w/2,h/2);c.restore()
}
function addVillagers(list,b){
 if(!visible(b)||b.hp<=0||b.k===16)return
 if(deliveryJobs.has(b.k)||isSeat(b)||[25,26,45].includes(b.k))workplaces.set(b.id,b)
 if(Z<=.38)return
 const count=b.left?1:b.active&&!defenses[b.k]?labor[b.k]:0
 for(let i=0;i<count;i++){
  const pose=yardPose(b,i,time)
  const {job,x,y,face,action,u,bench,side}=pose
  const away=awayFromBench.has(b.id*4+i)
  list.push({y:Math.max(y,b.y+.5),draw:()=>{
   shadow(bench,y,14)
   c.drawImage(workstation(job),bench-28,y-52,64,64)
   if(away)return
   paintVillager(x,y,face,job,action,u)
   if(action!=='work'||!graphics.particles||graphics.reduced||u<.52||u>.82)return
   const t=(u-.52)/.3
   if(['axe','pick','hammer','build'].includes(job)){
    c.save();c.globalAlpha=1-t
    for(let j=0;j<5;j++){
     const X=bench+side*(j-1)*6*t,Y=y-8-(24+j*7)*t+44*t*t
     line(X,Y,X+side*(j-1)*.87,Y-1.3,job==='hammer'?'#ffda6d':job==='pick'?'#e3e0d1':'#eec486',1.3)
    }
    c.restore()
   }
  }})
 }
}

// Record the previous visible axle, not the intended destination. Distance
// travelled drives both boot contact and wheel rotation, including at gates.
const axles=new WeakMap()
function snapshotFreight(){
 for(const group of [g.carts,g.haulers])if(group)for(const cart of group){
  if(!visible(cart)){axles.delete(cart);continue}
  let p=axles.get(cart)
  if(!p){p={distance:0,face:cart.face||1,turn:cart.face||1};axles.set(cart,p)}
  else{
   const d=dist(p,cart)
   if(d<12)p.distance+=d
   if(Math.abs(cart.x-p.x)>.05)p.face=Math.sign(cart.x-p.x)
   p.turn+=clamp(p.face-p.turn,-.35,.35)
  }
  p.x=cart.x;p.y=cart.y
 }
}
function freightPose(cart){
 const old=axles.get(cart),d=old?dist(old,cart):0
 const moving=d>0&&d<12&&!cart.stuck
 const t=moving?clamp(acc/.05,0,1):1
 const face=moving&&Math.abs(cart.x-old.x)>.05?Math.sign(cart.x-old.x):old?.face||cart.face||1
 return {x:moving?old.x+(cart.x-old.x)*t:cart.x,y:moving?old.y+(cart.y-old.y)*t:cart.y,
  face,turn:graphics.reduced?face:old?.turn??face,moving:moving&&!graphics.reduced,distance:graphics.reduced?0:(old?.distance||0)+(moving?d*t:0)}
}
function cartBody(cargo){
 const {tile,load,limb,shape,gradient,stroke,dot}=villageArt
 return tile('cart'+cargo,p=>{
  limb(p,-27,-14,13,-9,2,'#563019','#c38c55')
  shape(p,'M-14-16L-10-9H11L15-16Z','#4c2815')
  const kind=['','logs','ore','fruit','bread'][cargo]
  if(cargo){
   load(p,kind,-5,-17);load(p,kind,6,-17)
   if(cargo<3)load(p,kind,1,-21)
  }
  shape(p,'M-14-15H15L11-8H-11Z',gradient(p,-15,7,'#cd8d49','#6b381f'))
  for(let i of [-14.3,-11.9,-9.6])stroke(p,-11,i,11,i,'#54301d',.6)
  for(let x of [-10,10]){
   limb(p,x,-15,x*.77,-8,1.5,'#413b34','#9b9082')
   dot(p,x,-14,.48,.48,'#ede6cc')
  }
 })
}
function cartWheel(){
 const {tile,dot,stroke}=villageArt
 return tile('wheel',p=>{
  for(let i=0;i<8;i++){
   p.rotate(tau/8);stroke(p,0,0,0,7, '#311c11',1.8);stroke(p,0,0,0,7,'#c08b4b',.86)
  }
  for(let [r,color,w] of [[7,'#251d17',2.8],[7.4,'#b3ab9b',.7],[6.5,'#ab682f',1]]){
   p.beginPath();p.arc(0,0,r,0,tau);p.strokeStyle=color;p.lineWidth=w;p.stroke()
  }
  dot(p,0,0,2.35,2.35,'#a36738');dot(p,0,0,1,1,'#f6d69b')
 })
}
// The road cell is outside the footprint. Render the last strides to
// each painted threshold without changing raid routes or harvest timing.
function storageDoor(b){
 const w=sizes[b.k]*(1+.09*(b.lv-1))
 const [dx,dy]=isSeat(b)?[[-.28,.10],[-.26,.09],[-.13,.10]][b.lv-1]:
  b.k===26?[.12,-.04]:[-.08,-.06]
 return {x:b.x+w*dx,y:b.y+w*dy}
}
function deliveryPose(trip){
 const p=freightPose(trip),site=workplaces.get(trip.source),sink=workplaces.get(trip.sink)
 const bay=trip.bay||(sink?workBay(g,sink):null)
 const span=trip.home&&bay?Math.max(1,dist(trip.home,bay)):100
 const remaining=bay?dist(p,bay):Infinity
 if(site&&trip.home){
  const t=1-dist(p,trip.home)/Math.min(span,100)
  if(t>0){
   const bench=benchPoint(site,trip.slot)
   p.x+=(bench.x-trip.home.x)*t
   p.y+=(bench.y-trip.home.y)*t
  }
 }
 const job=yardJob(trip.kind??(trip.cargo===1?2:trip.cargo===2?3:14))
 const phase=trip.phase||'out',loaded=phase==='out'
 const drop=phase==='unload'||phase==='rise'
 let docked=false,cart=null
 if(sink&&(!trip.stuck||!loaded)){
  const t=drop?1:Math.max(0,1-remaining/Math.min(span,96))
  if(t>0){
   const door=storageDoor(sink)
   // Hand off the load from the trolley and leave it on the apron.
   const blend=Math.min(1,t*3)
   const side=door.x<bay.x?1:-1
   cart={x:p.x+(bay.x-p.x)*blend,y:p.y+(bay.y-p.y)*blend,turn:p.turn+(side-p.turn)*blend}
   if(drop){p.x=door.x+15;p.y=door.y}
   else {p.x+=(door.x+15-bay.x)*t;p.y+=(door.y-bay.y)*t}
   docked=t>.32
   if(drop||loaded&&t>.85)p.face=-1
  }
 }
 const action=drop?(phase==='unload'?'lower':'rise'):
  trip.hand||docked?(loaded?'carry':'walk'):p.moving?'push':'brace'
 const u=drop?clamp((trip.elapsed+acc)/unloadTime,0,1):p.distance/24%1
 return {...p,job,action,docked,cart,u:graphics.reduced?0:u,loaded}
}
function drawDelivery(trip,pose){
 const {x,y,face,distance,turn,job,action,u,loaded}=pose
 paintVillager(x,y,face,job,action,u)
 if(action==='rise'){
  const kind=yardLoad(job)
  const goods=villageArt.tile('delivery'+kind,p=>villageArt.load(p,kind,0,-5))
  c.save();c.globalAlpha=graphics.reduced?1:1-u*u
  c.drawImage(goods,x+face*16-28,y-52,64,64);c.restore()
 }
 if(trip.hand)return
 // Pivot the trolley on the road, then park it while the porter steps inside.
 const cargo=loaded&&!pose.docked?(trip.kind===6?4:trip.cargo):0
 const pivot=pose.cart?.turn??turn
 const X=(pose.cart?.x??x)+pivot*36,Y=(pose.cart?.y??y)+Math.sin((pivot+1)*Math.PI/2)*10
 shadow(X-3,Y,27);oval(X+pivot,Y,7,1.25,'#2f1a0bb0')
 c.save();c.translate(X,Y);c.scale((pivot<0?-1:1)*(.55+.45*Math.abs(pivot)),1)
 c.drawImage(cartBody(cargo),-28,-52,64,64)
 c.translate(1,-8);if(!pose.docked)c.rotate(distance/8)
 c.drawImage(cartWheel(),-28,-52,64,64)
 c.restore()
}
