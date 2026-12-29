'use strict'
// Snapshot only the previous visible pose. Interpolate by the fraction of a
// simulation step left in the accumulator. Never write a pose into a save.
const poses=new WeakMap()
const falls=new WeakMap()
function fieldTick(){
 const units=g.u
 for(const u of units){
  if(!visible(u)){poses.delete(u);continue}
  let pose=poses.get(u)
  if(!pose){pose={};poses.set(u,pose)}
  pose.x=u.x;pose.y=u.y;pose.stride=u.stride;pose.post=u.garrison;pose.face=u.face
 }
 snapshotFreight()
 g.tick(.05)
 for(const u of units){
  const pose=poses.get(u)
  if(!pose||!visible(u))continue
  if(pose.face!==u.face)pose.turned=g.t
  if(u.hp<=0&&!graphics.reduced&&!pose.post&&inView(u)&&!siegeRoles.has(u.kind)){
   // Use only the simulation's visible impact, including its lifetime.
   const hit=g.fx.find(f=>f.type==='dust'&&f.x===u.x&&f.y===u.y)
   if(hit)falls.set(hit,{sprite:fieldFrames(u)?.[0]||troopArt(u,false),face:u.face,size:troopSize(u.kind)})
  }
 }
}
const mounted=k=>k===9||k===10||k===11||k===13
function troopSize(k){
 return k===2?62:k>=17?76:mounted(k)?65:k===12?51:46
}
// At normal field scale use the same paintings and rig baked at 1.6×.
// Retain the original high-resolution artwork for close inspection.
function fieldFrames(u){
 return Z*D<=1.6?troopFrames[Number(u.red)*23+u.kind]:null
}
function troopArt(u,fire){
 const k=u.kind
 if(k===2)return sheets.village[13]
 if(k<2)return factionSprite(sheets.people[k*4+(fire?3:0)],u.red)
 return factionSprite(k>=19?sheets.citadel[k-19]:sheets.army[k-3],u.red)
}
// Draw the lower limbs behind the painted tunic or saddle. The planted foot
// travels backwards at march speed. Swing lifts the toe clear of the ground.
const strides=new WeakMap()
function strideFrame(src,k,frame){
 let frames=strides.get(src)
 if(!frames){frames=[];strides.set(src,frames)}
 if(frames[frame])return frames[frame]
 const horse=mounted(k),phase=frame*tau/12
 return frames[frame]=textureCanvas(horse?144:112,(p,n)=>{
  p.scale(n/100,n/100)
  p.lineCap='round'
  function limb(x,y,X,Y,width,base,light){
   const length=Math.hypot(X-x,Y-y)
   p.save();p.translate(x,y);p.rotate(Math.atan2(Y-y,X-x))
   const tone=p.createLinearGradient(0,-width*.5,0,width*.5)
   tone.addColorStop(0,'#211718');tone.addColorStop(.32,base);tone.addColorStop(.68,light)
   tone.addColorStop(.86,base);tone.addColorStop(1,'#251a1b')
   p.beginPath();p.moveTo(-1,-width*.5);p.lineTo(length,-width*.34)
   p.quadraticCurveTo(length+width*.55,0,length,width*.34)
   p.lineTo(-1,width*.5);p.quadraticCurveTo(-width*.55,0,-1,-width*.5)
   p.fillStyle=tone;p.fill();p.strokeStyle='#311f1cc4';p.lineWidth=.65;p.stroke()
   p.restore()
  }
  for(let side of [-1,1])for(let leg=0;leg<(horse?2:1);leg++){
   const angle=phase+(side<0?Math.PI:0)+leg*2.1
   const lift=Math.max(0,Math.sin(angle)),sweep=-Math.cos(angle)
   const hip=horse?(leg?69:31):48+side*5
   const foot=hip+sweep*(horse?15:14)+side*2-(horse?lift*4:0)
   const ground=96-lift*(horse?11:8)+Math.abs(Math.sin(phase))*(horse?3.6:2.6)
   const knee=(hip+foot)/2+(horse&&!leg?-1:1)*(2+lift*5)
   const leather=side<0?'#402820':'#734325',shine=side<0?'#815136':'#c88f5e'
   if(horse){
    const coat=k===11?'#ddcdbc':k===13?'#3b3431':'#8d4c26'
    limb(hip,64,knee,80-lift*4,9,coat,k===11?'#fff4da':shine)
    limb(knee,80-lift*4,foot-2,ground-5,5.5,coat,k===11?'#fff5dc':'#b1895b')
    limb(foot-2,ground-5,foot,ground-2,4.6,coat,shine)
    limb(foot,ground-2,foot+2,ground,4,'#32282a','#958879')
   }else{
    limb(hip,63,knee,79-lift*4,10,'#584331','#94816d')
    limb(knee,79-lift*4,foot,ground-3,8,leather,shine)
    limb(foot-2,ground-3,foot+7,ground-2,6,leather,shine)
    limb(foot-2,ground,foot+7,ground,1.4,'#241914','#865a3e')
    for(let j=1;j<4;j++){
     const ankle=knee+(foot-knee)*j/4
     limb(ankle-3,79-lift*4+3.4*j,ankle+2,80-lift*4+3.4*j,1,leather,shine)
    }
    limb(knee-3,79-lift*4,knee+3,79-lift*4,3,leather,shine)
   }
  }
  // Follow the hem around the coat, shield and the medic's longer robe.
  const hem=k===16?81:k===12||horse?73:70
  p.beginPath();p.moveTo(0,0);p.lineTo(100,0);p.lineTo(100,hem-4)
  p.lineTo(65,hem-4);p.lineTo(52,hem+3);p.lineTo(27,hem-2);p.lineTo(0,hem)
  p.closePath();p.clip()
  p.drawImage(src,0,0,100,100)
 })
}
function unitPose(u){
 const old=poses.get(u),k=u.kind,engine=siegeRoles.has(k),horse=mounted(k)
 const smooth=old&&old.post===u.garrison&&Math.abs(old.x-u.x)<15&&Math.abs(old.y-u.y)<15
 const blend=smooth?1-clamp(acc/.05,0,1):0
 const x=blend?u.x+(old.x-u.x)*blend:u.x,y=blend?u.y+(old.y-u.y)*blend:u.y
 const stride=blend?u.stride+(old.stride-u.stride)*blend:u.stride
 const phase=stride/(horse?49:28)
 const age=.28-(u.swing||0)+acc
 const hit=age<.28,shot=types[k][1]>=75
 const recoil=hit?Math.sin(Math.PI*age/.28):0
 const ready=!!u.aim&&!u.walk&&u.wait>0&&u.wait<.23
 const size=troopSize(k)
 const frames=fieldFrames(u),firing=hit||shot&&ready
 let art=frames?frames[k<2&&firing?1:0]:troopArt(u,firing),shift=0,lift=0,tilt=0
 if(!graphics.reduced){
  if(hit){
   shift=recoil*(shot?-3:k===17?9:5)
   tilt=recoil*(shot?-.07:engine?0:.14)
  }else if(u.walk){
   if(k<2){
    const i=Math.floor(phase*4)%4
    art=frames?frames[2+i]:factionSprite(sheets.march[k*4+i],u.red)
   }else if(!engine&&Z>.43){
    const i=Math.floor(phase*12)%12
    art=frames?frames[1+i]:strideFrame(art,k,i)
   }
   lift=Math.abs(Math.sin(phase*tau))*(engine?.42:horse?2.6:1.25)
   if(horse&&u.aim)tilt=.055
  }else if(ready){
   tilt=-.09*(1-u.wait/.23)
  }else if(shot&&u.wait>0){
   tilt=.1*Math.sin(Math.PI*clamp(u.wait/types[k][3],0,1))
  }else if(!engine)lift=Math.sin(time*2.6+u.id)*.42
  if(old?.turned&&g.t-old.turned+acc<.16)tilt-=.13*Math.sin((g.t-old.turned+acc)*Math.PI/.16)
 }
 return {x,y,art,size,shift,lift,tilt,phase}
}
function drawFall(f,t){
 const body=falls.get(f)
 if(!body||graphics.reduced)return
 const {sprite,size,face}=body
 c.save();c.translate(f.x,f.y);c.scale(face,1)
 c.globalAlpha=clamp((1-t)*2.4,0,1)
 c.rotate(-Math.min(1,t*t*3.8)*1.46)
 stamp(sprite,0,2,size)
 c.restore()
}
// One cached contact shadow, projected silhouette and livery stroke per
// kind/direction. Avoid per-soldier projection and path work in large armies.
const footings=new Map()
function footing(u,x,y,size,selected){
 const cast=graphics.shadows&&Z>.55&&!u.garrison
 const mark=!selected&&u.kind>=2
 const key=cast?u.kind*64+Number(u.red)*8+4+Number(mark)*2+Number(u.face<0):
  mark?2000+size*4+Number(u.red):2000
 let tile=footings.get(key)
 if(!tile){
  tile=document.createElement('canvas')
  tile.width=192;tile.height=70
  const p=tile.getContext('2d')
  p.translate(66,28);p.scale(112,112)
  if(cast){
   p.save();p.transform(u.face,0,-.55,-.28,0,0)
   p.globalAlpha=.3;p.drawImage(silhouette(troopArt({kind:u.kind,red:false},false)),-.5,-.93,1,1);p.restore()
  }
  p.drawImage(shade,-.43,-.19,1.06,.45)
  if(mark){
   p.beginPath();p.ellipse(0,0,.3,.123,0,.25,Math.PI-.25)
   p.strokeStyle='#1d1816bd';p.lineWidth=3/size;p.stroke()
   p.strokeStyle=factionColor(u.red);p.lineWidth=1.6/size;p.stroke()
  }
  footings.set(key,tile)
 }
 const scale=size/112
 c.drawImage(tile,x-66*scale,y-28*scale,192*scale,70*scale)
}
// Reuse selection outlines across a whole company and its queued orders.
const outlines=new Map()
function selectionRing(x,y,narrow,contactSize){
 const key=contactSize*2+Number(narrow)
 let tile=outlines.get(key)
 if(!tile){
  tile=textureCanvas(192,p=>{
   p.translate(72,96);p.scale(2,2)
   if(contactSize)p.drawImage(shade,-.43*contactSize,-.19*contactSize,1.06*contactSize,.45*contactSize)
   p.beginPath();p.ellipse(0,0,narrow?14:19,narrow?7:10,0,0,tau)
   p.fillStyle='#93ef903f';p.fill()
   p.strokeStyle='#162f18';p.lineWidth=4;p.stroke()
   p.strokeStyle='#c3ff8d';p.lineWidth=2.3;p.stroke()
  })
  outlines.set(key,tile)
 }
 c.drawImage(tile,x-36,y-48,96,96)
}
function person(u){
 const {kind,red,face}=u
 let {x,y,art,size,shift,lift,tilt,phase}=unitPose(u)
 if(u.garrison){
  const wall=g.b.find(b=>b.id===u.garrison)
  if(wall){
   const anchor=position(u,wall)
   x=anchor.x+((u.id%4)-1.5)*13;y=anchor.y-(wall.k===16?32:62)
  }
 }
 const selected=picked.has(u.id),engine=siegeRoles.has(kind)
 const ring=selected||withinBox(u)
 const combined=ring&&(!graphics.shadows||Z<=.55||u.garrison)
 if(!combined)footing(u,x,y,size,ring)
 if(ring)selectionRing(x,y,!!u.via,combined?size:0)
 if(graphics.particles&&!graphics.reduced&&u.walk&&Z>.57){
  const t=phase%1,r=4+t*10
  c.globalAlpha=(1-t)*.54;c.drawImage(sand,x-face*t*18-r,y-r-t*4,2*r,2*r);c.globalAlpha=1
 }
 const base=y+(engine?6:mounted(kind)?3:2)-lift
 if(tilt){
  c.save();c.translate(x+face*shift,base);c.rotate(face*tilt)
  stamp(art,0,0,size,size,face);c.restore()
 }else stamp(art,x+face*shift,base,size,size,face)
 if(u.hp<u.max||red||selected&&!u.via)bar(x,y-size-5,u.hp,u.max,red,engine?38:28)
}

// Every arrow in a volley shares one texture. Flight, height, rotation
// and impact timing still come from its own trajectory.
let arrowHead
function projectile(f,t){
 const rock=f.type==='rock',dx=f.X-f.x,dy=f.Y-f.y
 const height=graphics.reduced?0:Math.min(rock?98:45,Math.hypot(dx,dy)*.28)
 const x=f.x+dx*t,y=f.y+dy*t-4*height*t*(1-t)
 if(!inView({x,y},55))return
 if(graphics.shadows)shadow(x,f.y+dy*t+13,rock?21:8)
 c.save();c.translate(x,y);c.rotate(Math.atan2(dy-4*height*(1-2*t),dx))
 if(rock){
  if(graphics.particles&&!graphics.reduced){
   for(let i=1;i<5;i++){
    c.globalAlpha=.7-i*.13
    c.drawImage(sand,-8-i*7,-7+i,14,14)
   }
   c.globalAlpha=1
  }
  c.rotate(9*t)
  oval(0,0,7,6,'#615653','#281f20',1.7)
  oval(-2,-2,4,2,'#b8a395')
 }else{
  arrowHead??=textureCanvas(96,p=>{
   p.scale(4,4);p.translate(22,12)
   const stroke=(x,y,X,Y,color,w)=>{
    p.beginPath();p.moveTo(x,y);p.lineTo(X,Y)
    p.strokeStyle=color;p.lineWidth=w;p.stroke()
   }
   stroke(-19,0,0,0,'#482715',2.8)
   stroke(-19,-.5,0,-.5,'#ffefa7',1.3)
   for(const sign of [-1,1]){
    stroke(-15,0,-20,3*sign,'#ffdd91',1.7)
    stroke(-4,2*sign,1,0,'#e4eff8',1.5)
   }
  })
  c.drawImage(arrowHead,-22,-12,24,24)
 }
 c.restore()
}
function drawEffect(f){
 const t=clamp(1-(f.life+.05-acc)/f.total,0,1),x=f.x,y=f.y
 if(f.type==='arrow'||f.type==='rock'){projectile(f,t);return}
 if(!inView(f,130))return
 c.save()
 if(f.type==='dust'){
  drawFall(f,t)
  if(graphics.reduced){c.restore();return}
  c.globalAlpha=(1-t)*.75
  const r=9+t*18
  for(let i=0;i<(graphics.particles?10:4);i++){
   const spread=falls.has(f)?24:47
   c.drawImage(sand,x+Math.sin(i*7)*t*spread-r,y+Math.cos(i*7)*t*spread*.6-r,2*r,2*r)
  }
 }else if(f.type==='volley'){
  oval(x,y,110,110,'rgba(241,92,23,'+(.35*(1-t))+')')
  oval(x,y,110,110,'#ffe7a4',2)
 }else if(f.type==='strike'){
  oval(x,y,32-12*t,18-8*t,'#ff684d',4)
 }else if(f.type==='flag'){
  c.globalAlpha=Math.min(1,4*(1-t))
  oval(x,y,22+10*t,10+6*t,'#fff398',3)
  banner(x,y,bannerColor(),65)
 }else{
  c.translate(x,y-20);c.globalAlpha=1-t
  c.beginPath();c.moveTo(-16,-12);c.quadraticCurveTo(-4,8,21,11)
  c.quadraticCurveTo(-5,1,-16,-12);c.fillStyle='#fff0bd';c.fill()
  if(graphics.particles&&!graphics.reduced){
   c.drawImage(lantern,-16,-16,32,32)
   for(let i=0;i<7;i++){
    const a=i*2.4,r=t*(13+i*2)
    line(Math.cos(a)*r,Math.sin(a)*r+t*t*13,Math.cos(a)*(r+4),Math.sin(a)*(r+4)+t*t*13,'#ffde85',1.35)
   }
  }
 }
 c.restore()
}
