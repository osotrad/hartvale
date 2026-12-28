'use strict'
// All derived textures live on the rendering side of the fixed tick.
function textureCanvas(size,paint){
 const tile=document.createElement('canvas')
 tile.width=tile.height=size
 paint(tile.getContext('2d'),size)
 return tile
}
const silhouettes=new WeakMap()
function silhouette(sprite){
 if(!silhouettes.has(sprite))silhouettes.set(sprite,textureCanvas(128,(p,n)=>{
  p.drawImage(sprite,0,0,n,n)
  p.globalCompositeOperation='source-in'
  p.fillStyle='#111527';p.fillRect(0,0,n,n)
 }))
 return silhouettes.get(sprite)
}
function castShadow(sprite,x,y,w,h,face=1){
 c.save();c.translate(x,y)
 c.transform(face,0,-.55,-.28,0,0)
 c.globalAlpha=.32
 stamp(silhouette(sprite),0,h*.1,w,h)
 c.restore()
}
function haze(core,body,edge){
 return textureCanvas(96,p=>{
  const tint=p.createRadialGradient(48,48,0,48,48,48)
  tint.addColorStop(0,core);tint.addColorStop(.37,body);tint.addColorStop(1,edge)
  p.fillStyle=tint;p.fillRect(0,0,96,96)
 })
}
const lantern=haze('#fffbbc','#ffae3899','#ff712500')
const soot=haze('#352937cf','#4b4147ae','#8c817000')
const steam=haze('#fff9ebad','#e8e7df7d','#f1f1dd00')
const sand=haze('#efdbafbb','#d9b68988','#e4c49000')
const courtyard=textureCanvas(384,p=>{
 let seed=10232
 const r=()=>((seed=seed*16807%2147483647)/2147483647)
 p.translate(192,192)
 const clay=p.createRadialGradient(0,0,52,0,0,190)
 clay.addColorStop(0,'#704322');clay.addColorStop(.61,'#ae7a42dc');clay.addColorStop(1,'#dcaa6700')
 p.fillStyle=clay;p.fillRect(-192,-192,384,384)
 for(let ring=0;ring<13;ring++){
  const count=8+ring*5
  for(let i=0;i<count;i++){
   p.rotate(tau/count)
   if(ring>8&&r()<(ring-8)*.23)continue
   const x=ring*12+8,y=-6+r(),w=9+r()*3,h=9+r()*3
   p.globalAlpha=Math.min(1,(14-ring)*.21)
   p.fillStyle='#4d3929';p.fillRect(x,y,w+1,h+1)
   p.fillStyle=['#b5a282','#ae9876','#c4ae8d','#99846a'][i%4];p.fillRect(x,y,w,h)
   p.fillStyle='#ecd2a78f';p.fillRect(x,y,w,1.6)
  }
 }
})
function smoke(x,y,fire=false){
 if(graphics.reduced||Z<.38||!graphics.particles&&(graphics.resolution===0||adaptiveField.level))return
 c.save()
 const count=graphics.particles?10:5
 for(let i=0;i<count;i++){
  const t=(time*(fire?.52:.28)+i/count+x*.037)%1
  const r=7+t*(fire?34:20)
  c.globalAlpha=(fire?.85:.62)*(1-t)
  c.drawImage(fire?soot:steam,x+39*t*t+Math.sin(time*2+t*8)*5*t-r,y-78*t-r,2*r,2*r)
 }
 c.restore()
}
function blaze(x,y){
 c.save();c.drawImage(lantern,x-55,y-80,110,110)
 const clock=graphics.reduced?0:time
 for(let j=0;j<11;j++){
  const t=(clock*(1.25+j*.043)+j*.371)%1
  const X=x+Math.sin(j*7)*19+t*t*10,Y=y-10-t*37
  c.globalAlpha=1-t
  c.beginPath();c.moveTo(X-8,Y)
  c.quadraticCurveTo(X-3,Y-4,X+Math.sin(t*7)*8,Y-23)
  c.quadraticCurveTo(X+15,Y+6,X-8,Y)
  c.fillStyle=j%2?'#ff6622':'#ffb01f';c.fill()
  oval(X,Y-4,3,6,'#fff5a6')
 }
 c.restore();smoke(x,y-38,true)
}
function nightfall(){
 return graphics.lighting&&g.started?(1-Math.cos(g.t*Math.PI/90))*.5:0
}
function lanterns(b,w){
 const intensity=nightfall()
 if(intensity<.15||!b.active||b.left||Z<.38)return
 const {x,y,k}=b
 if([3,4,14,16,19,25,27].includes(k))return
 c.save()
 c.globalAlpha=intensity
 for(const sign of isSeat(b)?[-1,1]:[-1]){
  const X=x+sign*w*.28,Y=y-w*.085,r=w*.29
  c.drawImage(lantern,X-r,Y-r,r*2,r*2)
  line(X,Y+10,X,Y-3,'#281915',2.6)
  line(X-.6,Y+9,X-.6,Y-3,'#ba8452',.85)
  c.fillStyle='#33201b';c.fillRect(X-3.2,Y-9,6.4,9)
  c.fillStyle='#ffd266';c.fillRect(X-2.2,Y-8,4.4,6.4)
  oval(X,Y-5,1.1,graphics.reduced?2.7:2.7+.5*Math.sin(time*11+b.id),'#fffce0')
  line(X-4,Y-9,X+4,Y-9,'#362115',1.7)
  line(X-2,Y-10,X+2,Y-10,'#b47e36',1.1)
 }
 c.restore()
}
function sky(){
 if(!graphics.lighting&&(!graphics.weather||graphics.reduced))return
 const night=nightfall(),sunset=Math.sin(night*Math.PI)
 c.save();c.setTransform(D,0,0,D,0,0)
 if(graphics.lighting){
  const wash=c.createLinearGradient(0,0,W,H)
  wash.addColorStop(0,'rgba(255,210,121,'+(.1+.15*sunset-.1*night)+')')
  wash.addColorStop(.55,'rgba(218,120,55,'+(.085*sunset)+')')
  wash.addColorStop(1,'#09234321')
  c.fillStyle=wash;c.fillRect(0,0,W,H)
  if(night>.01){c.fillStyle='rgba(8,20,65,'+night*.36+')';c.fillRect(0,0,W,H)}
 }
 const snow=regions[regionId][5]===8,rain=regionId===9
 if(graphics.weather&&!graphics.reduced&&(rain||snow)){
  for(let layer=0;layer<3;layer++){
   const speed=1+layer*.56
   c.beginPath()
   for(let i=0;i<(graphics.particles?65:32);i++){
    const u=i*47+layer*113
    const x=(u*73.67+time*speed*(snow?16:63)+Math.sin(time+u)*12)%(W+44)-20
    const y=(u*137.31+time*speed*(snow?29:365))%(H+38)-18
    c.moveTo(x,y);c.lineTo(x+speed*(snow?.6:2.1),y+speed*(snow?.7:11))
   }
   c.lineCap='round';c.lineWidth=snow?speed*1.33:speed*.58
   c.strokeStyle=['#d9ecff55','#e5f0ff8a','#fffafac4'][layer];c.stroke()
  }
 }
 c.restore()
}
