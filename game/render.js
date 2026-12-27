'use strict'
const $=id=>document.getElementById(id), canvas=$('field'), c=canvas.getContext('2d')
const sheets={},cam={x:804,y:center,z:1},tau=Math.PI*2
let rejectedSite=null
let W,H,Z,D,time=0,selection=null,mode='',start=null,ghost=null
const getPic=async name=>{
 let img=new Image()
 img.src='assets/'+name+'.webp';await img.decode()
 if(name==='valley'||name==='grass'){sheets[name]=img;return}
 // The hand-painted cells have slightly irregular gutters.
 let xs=name==='village'?[0,318,625,934,1254]:[0,313,624,939,1254]
 let ys=name==='icons'?[0,315,619,935,1247]:name==='people'||name==='march'?[0,311,621,940,1254]:name==='frontier'?[0,311,625,929,1254]:[0,311,616,933,1254]
 sheets[name]=Array.from({length:16},(_,i)=>{
  let m=i%4,n=i>>2,x=xs[m],y=ys[n]
  let tile=document.createElement('canvas')
  tile.width=xs[m+1]-x;tile.height=ys[n+1]-y
  tile.getContext('2d').drawImage(img,-x,-y)
  return tile
 })
}
function resize(){
 W=innerWidth;H=innerHeight;D=Math.min(devicePixelRatio,2)
 canvas.width=W*D;canvas.height=H*D;constrain()
}
function constrain(){
 cam.z=clamp(cam.z,.15,2.7);Z=Math.max(W/MW,H/MH,cam.z*W/1100,cam.z*H/690)
 cam.x=clamp(cam.x,W/2/Z,MW-W/2/Z);cam.y=clamp(cam.y,H/2/Z,MH-H/2/Z)
}
function point(x,y){return {x:cam.x+(x-W/2)/Z,y:cam.y+(y-H/2)/Z}}
function zoom(x,y,r){
 let p=point(x,y);cam.z*=r;constrain()
 cam.x=p.x-(x-W/2)/Z;cam.y=p.y-(y-H/2)/Z;constrain()
}
function oval(x,y,w,h,color,stroke=0,width=1){
 c.beginPath();c.ellipse(x,y,w,h,0,0,tau)
 if(typeof stroke==='string'){
  c.fillStyle=color;c.fill();c.lineWidth=width;c.strokeStyle=stroke;c.stroke()
 }else if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
 else {c.fillStyle=color;c.fill()}
}
function line(x,y,X,Y,col,w){
 c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.strokeStyle=col;c.lineWidth=w;c.stroke()
}
function stamp(src,x,y,w,h=w,flip=1){
 if(flip<0){c.save();c.translate(x,y);c.scale(-1,1);c.drawImage(src,-w/2,-h,w,h);c.restore()}
 else c.drawImage(src,x-w/2,y-h,w,h)
}
const shade=document.createElement('canvas')
shade.width=160;shade.height=160
let sc=shade.getContext('2d'),grad=sc.createRadialGradient(80,80,3,80,80,80)
grad.addColorStop(0,'#180e06b0');grad.addColorStop(.55,'#1e15095c');grad.addColorStop(1,'#160f0900')
sc.fillStyle=grad;sc.fillRect(0,0,160,160)
function shadow(x,y,w){c.drawImage(shade,x-w*.55,y-w*.24,w*1.35,w*.58)}
function bar(x,y,hp,max,red,w){
 c.fillStyle='#171416';c.fillRect(x-w/2-1,y-1,w+2,6)
 c.fillStyle=red?factionColor(red):'#92cf62';c.fillRect(x-w/2,y,w*clamp(hp/max,0,1),4)
}
function smoke(x,y){
 for(let i=0;i<9;i++){
  let n=(time*.25+i/9)%1
  oval(x+n*n*32+Math.sin(n*8+time)*5*n,y-n*74,4+n*13,6+n*11,'rgba(240,237,219,'+(.24*(1-n))+')')
 }
}
const masonry=new WeakMap()
function stone(b){
 let {a,b:end}=b,cache=masonry.get(b)
 if(!cache){
  let el=document.createElement('canvas'),cx=el.getContext('2d')
  let X=Math.min(a.x,end.x)-20,Y=Math.min(a.y,end.y)-60
  el.width=(Math.abs(a.x-end.x)+58)*2;el.height=(Math.abs(a.y-end.y)+94)*2
  cx.scale(2,2);cx.translate(a.x-X,a.y-Y)
  let dx=end.x-a.x,dy=end.y-a.y,L=Math.hypot(dx,dy),n=Math.ceil(L/12),w=L/n
  // The wall faces follow the segment while the masonry courses stay vertical.
  const sx=dx/L,sy=dy/L
  // Give an edge-on wall some thickness without moving either endpoint.
  const shear=Math.abs(sx)<.19?-Math.sign((sx||1)*sy)*(.19-Math.abs(sx)):0
  let light=dx*dy>0
  let seed=37
  function rand(){seed=seed*16807%2147483647;return seed/2147483647}
  cx.strokeStyle='#21120363';cx.lineWidth=20
  cx.beginPath();cx.moveTo(9,4);cx.lineTo(dx+9,dy+4);cx.stroke()
  cx.save();cx.transform(sx,sy,shear,1,0,0)
  cx.fillStyle='#4d3f34';cx.fillRect(0,-35,L,36)
  for(let j=0;j<7;j++)for(let i=0;i<n+(j%2);i++){
   let x=Math.max(0,(i-j%2*.5)*w),y=-35+j*5,wide=Math.min(L-x,i===0&&j%2?w*.5:w)-.7
   cx.fillStyle='hsl('+(28+rand()*12)+' 15% '+((light?54:42)+rand()*18-j*1.55)+'%)'
   cx.fillRect(x,y,wide,4.6)
   cx.fillStyle='#ffefd962';cx.fillRect(x,y,wide,.75)
   for(let l=0;l<6;l++){cx.fillStyle=rand()>.5?'#fffac82a':'#23160039';cx.fillRect(x+rand()*wide,y+rand()*4,1.3,1.1)}
  }
  cx.restore()
  function stroke(y,width,color){
   cx.beginPath();cx.moveTo(0,y);cx.lineTo(dx,dy+y);cx.strokeStyle=color;cx.lineWidth=width;cx.stroke()
  }
  stroke(-31,12,'#554737');stroke(-33,11,'#cab797');stroke(-34,8,'#80756b')
  for(let j=0;j<n;j++){
   let x=j*dx/n,y=j*dy/n-35
   for(let [v,col] of [[0,'#564436'],[-2,'#978575'],[-5,'#b7a68d'],[-8,'#f3dfc2']]){
    cx.beginPath();cx.moveTo(x,y+v);cx.lineTo(x+dx/n*.56,y+v+dy/n*.56);cx.strokeStyle=col;cx.lineWidth=7;cx.stroke()
   }
  }
  cache={el,X,Y};masonry.set(b,cache)
 }
 c.drawImage(cache.el,cache.X,cache.Y,cache.el.width/2,cache.el.height/2)
}
const square=document.createElement('canvas')
square.width=480;square.height=290
{
 const p=square.getContext('2d')
 p.translate(233,145);p.scale(1,.55);p.rotate(Math.PI*.25)
 p.fillStyle='#705036';p.fillRect(-139,-139,278,278)
 for(let x=-139;x<139;x+=8)for(let y=-139;y<139;y+=8){
  p.fillStyle='hsl(35 25% '+(45+Math.random()*17)+'%)';p.fillRect(x,y,7.2,7.2)
 }
}
function spriteFor(k){
 if(k>=45)return [[8,13,11][k-45],'guild']
 if(k>=33)return [k-29,'citadel']
 if(k>=17)return [k-17,'guild']
 return [k,'village']
}
function buildingSheet(k){const [i,bank]=spriteFor(k);return sheets[bank][i]}
// Tint cloth only, preserving skin, armour and wood. Keep the derived art
// outside the simulation so snapshots and replays never contain canvases.
const uniforms=new WeakMap()
function factionSprite(src,side,building=false){
 if(!side)return src
 let variants=uniforms.get(src)
 if(!variants){variants=new Map();uniforms.set(src,variants)}
 if(variants.has(side))return variants.get(side)
 const el=document.createElement('canvas')
 el.width=el.height=building?256:160
 const ctx=el.getContext('2d',{willReadFrequently:true})
 ctx.drawImage(src,0,0,el.width,el.height)
 const image=ctx.getImageData(0,0,el.width,el.height),p=image.data
 const dye=side===2?[.78,.27,1]:side===3?[1,.54,.09]:[1,.16,.12]
 for(let i=0;i<p.length;i+=4){
  const r=p[i],green=p[i+1],blue=p[i+2]
  if(p[i+3]&&blue-r>15&&blue-green>6){
   let strength=Math.min(1,(blue-r)/40)
   for(let j=0;j<3;j++)p[i+j]+=(r+(blue-r)*dye[j]-p[i+j])*strength
  }
 }
 ctx.putImageData(image,0,0)
 variants.set(side,el)
 return el
}
const sitesByRealm=new WeakMap()
function drawBuildSites(){
 const exposed=g.config?.fog?g.b.filter(b=>b.red&&visible(b)).map(b=>b.id):[]
 const key=[g.rev,pick,...g.estates.map(e=>e.owner),...exposed].join('/')
 let data=sitesByRealm.get(g)
 if(data?.key!==key){
  const points=[]
  // Limit static tests to owned land. Troops can still move between frames.
  for(let x=96;x<MW;x+=48)for(let y=96;y<MH;y+=48){
   const p={x,y}
   if(g.owns(p)&&g.preview(pick,p,null,true))points.push(p)
  }
  data={key,points};sitesByRealm.set(g,data)
 }
 // A single fill for the visible dots. Keep moving opponents out of
 // the static cache and exclude hidden troops from every preview.
 const rivals=g.u.filter(u=>u.red&&visible(u)&&inView(u,145))
 c.beginPath()
 for(const p of data.points){
  if(!inView(p,0)||g.wagon&&dist(g.wagon,p)<sizes[pick]*.42+26)continue
  if(rivals.some(u=>{
   const dx=u.x-p.x,dy=u.y-p.y
   return dx*dx+dy*dy<145*145
  }))continue
  c.moveTo(p.x+2,p.y);c.arc(p.x,p.y,2,0,tau)
 }
 c.fillStyle='#ffeda9ac';c.fill()
}
function structure(b){
 let {k,x,y,lv}=b,w=sizes[k]*(1+.09*(lv-1)),h=w,base=y+.18*w
 if(k===16)stone(b)
 else{
  let sprite=isSeat(b)&&lv<3?sheets.frontier[(lv-1)*2+Number(!!b.red)]:b.red&&k===9?sheets.frontier[13]:buildingSheet(k)
  if(b.left)sprite=sheets.frontier[11]
  if(selection===b)oval(x,y,w*.63,w*.32,'#ffe793',3)
  if(b.red&&!b.left&&[8,15,11].includes(k))sprite=factionSprite(sprite,b.red,true)
  stamp(sprite,x,base,w,h)
  if(b.k===0)banner(x+w*.32,y-w*.19,bannerColor(),w*.55)
  if(b.red>1)banner(x,y-w*.32,b.red===2?'#8f3ec4':'#e4620c',w*.7)
  else if(b.red&&!isSeat(b)&&k!==9)banner(x+w*.31,y,'#a62115',w*.61)
  if(b.active&&[1,6,10].includes(k))smoke(x-w*.16,y-w*.61)
  if(b.left)bar(x,y+18,buildTime(k)-b.left,buildTime(k),false,62)
  else if(!b.active||b.lv>1){
   oval(x+26,y-40,12,12,'#102133')
   c.fillStyle='#ffde93';c.font='bold 16px serif';c.textAlign='center';c.fillText(b.active?['','I','II','III'][lv]:'!',x+26,y-34)
  }
 }
 if(b.hp<b.max)bar(x,y-(h*.84||50),b.hp,b.max,b.red,Math.max(w*.46,42))
 if(b.hp<b.max*.45){
  for(let j=0;j<14;j++){
   let t=(time*1.7+j/14)%1
   oval(x+Math.sin(j*5)*18+t*9,y-22-t*36,6-5*t,11-8*t,j%2?'#ff9424c0':'#fff25bdf')
  }
  smoke(x,y-48)
 }
}
const factionColor=side=>side===2?'#c773ff':side===3?'#ffab48':side?'#ff543c':'#389fff'
function person(u){
 let {kind,x,y,red,walk,face}=u
 if(u.garrison){
  let wall=g.b.find(b=>b.id===u.garrison)
  if(wall){
   let anchor=position(u,wall)
   x=anchor.x+((u.id%4)-1.5)*13;y=anchor.y-(wall.k===16?32:62)
  }
 }
 let step=Math.floor(u.stride/6)%4,act=u.swing>.08,selected=picked.has(u.id)
 shadow(x,y,kind===2?49:25)
 if(selected||withinBox(u)){
  const w=u.via?14:19,h=u.via?7:10
  oval(x,y,w,h,'#93ef903f');oval(x,y,w,h,'#162f18',4);oval(x,y,w,h,'#c3ff8d',2.3)
 }
 if(kind===2){
  oval(x,y,24,9,red?factionColor(red)+'bf':'#0369a4bc')
  stamp(sheets.village[13],x,y+6,55,49,face)
 }else if(kind>=3){
  let size=kind>=17?76:kind>=9&&kind<=13&&kind!==12?62:45
  const sprite=kind>=19?sheets.citadel[kind-19]:sheets.army[kind-3]
  stamp(factionSprite(sprite,red),x+(act?4*face:0),y+2+(walk?Math.sin(u.stride*.5)*2:0),size,size,face)
  oval(x,y-size+5,6,3,factionColor(red),'#251805',1)
 }else if(walk&&!act){
  const sprite=red>1?factionSprite(sheets.march[kind*4+step],red):sheets.march[(red?8:0)+kind*4+step]
  stamp(sprite,x,y+2-(step%2)*1.7,42,43,face)
 }else{
  let i=red?8+kind*2+Number(act):kind*4+(act?3:0)
  const sprite=red>1?factionSprite(sheets.people[kind*4+(act?3:0)],red):sheets.people[i]
  stamp(sprite,x+face*(act?4:0),y+2+Math.sin(time*2+u.id)*.6,42,43,face*(red===true?-1:1))
 }
 if(u.hp<u.max||red||selected&&!u.via)bar(x,y-48,u.hp,u.max,red,28)
}
function drawEffect(f){
 let t=1-f.life/f.total,x=f.x,y=f.y
 if(f.type==='arrow'||f.type==='rock'){
  x+=(f.X-x)*t;y+=(f.Y-y)*t-50*Math.sin(Math.PI*t)
  if(f.type==='rock')oval(x,y,8,8,'#332d28')
  else {line(x,y,x+(f.x-f.X)*.1,y+(f.y-f.Y)*.1+15*Math.cos(Math.PI*t),'#fff1b2',2.3);oval(x,y,2,2,'#281603')}
 }else if(f.type==='dust'){
  for(let i=0;i<12;i++)oval(x+Math.sin(i*7)*t*50,y+Math.cos(i*7)*t*30,5+t*11,5+t*10,'rgba(233,207,161,'+(.7*(1-t))+')')
 }else if(f.type==='volley'){oval(x,y,110,110,'rgba(241,92,23,'+(.35*(1-t))+')');oval(x,y,110,110,'#ffe7a4',2)}else if(f.type==='strike'){oval(x,y,32-12*t,18-8*t,'#ff684d',4)}else if(f.type==='flag'){
  oval(x,y,22+10*t,10+6*t,'#fff398',3)
  line(x,y,x,y-72,'#3c1c0d',4);line(x,y-62,x+29,y-55,'#1360c1',16)
 }else line(x-17+t*20,y-34,x+19,y-7,'#ffdf8d',4*(1-t))
}
function drawSupplies(){
 c.save()
 const guards=new Set(g.soldiers.map(u=>u.supplyPost))
 for(const {b,start,route,stuck} of supplyLines(g)){
  if(stuck){oval(start.x,start.y,23,15,'#f46e54',4);continue}
  c.beginPath();c.moveTo(start.x,start.y)
  for(const p of route)c.lineTo(p.x,p.y)
  c.setLineDash([]);c.lineWidth=6/Z;c.strokeStyle='#1c1916b8';c.stroke()
  c.setLineDash([10/Z,6/Z]);c.lineDashOffset=-time*18/Z
  c.lineWidth=2.7/Z;c.strokeStyle=guards.has(b.id)?'#82ffdc':'#ffda79';c.stroke()
 }
 c.setLineDash([])
 for(let e of g.freight?.events||[])if(e.key==='lost'&&g.t-e.at<60){
  oval(e.x,e.y,22,14,'#ff795c',3)
  for(let a of [-1,1])line(e.x-8,e.y+7*a,e.x+8,e.y-7*a,'#ffdd9f',3)
 }
 c.restore()
}
function render(){
 c.setTransform(Z*D,0,0,Z*D,(W/2-cam.x*Z)*D,(H/2-cam.y*Z)*D)
 let list=[]
 scenery(list)
 if(g.truce>g.t){
  c.save();c.setLineDash([12/Z,7/Z])
  for(const b of g.b)if(isSeat(b)&&visible(b))oval(b.x,b.y,truceRadius,truceRadius,'#ffe096cd',2/Z)
  c.restore()
 }
 if(g.showSupply)drawSupplies()
 if(g.wagon){
  const w=g.wagon
  oval(w.x,w.y,escortRadius,escortRadius,'#f9df8825',w.blocked?'#ff7751':'#ffdf77',2/Z)
  list.push({y:w.y,draw:()=>{
   shadow(w.x,w.y,59)
   stamp(sheets.frontier[14],w.x,w.y+6,72,66,w.route?.[0]?.x<w.x?1:-1)
   bar(w.x,w.y-64,w.hp,160,false,54)
  }})
 }
 if(g.wagon?.route?.length){
  c.save();c.setLineDash([9/Z,6/Z])
  c.beginPath();c.moveTo(g.wagon.x,g.wagon.y)
  for(const p of g.wagon.route)c.lineTo(p.x,p.y)
  c.strokeStyle='#ffe396';c.lineWidth=2.5/Z;c.stroke();c.restore()
 }
 if(linePreview){
  for(let p of slots(chosen(),linePreview,0))oval(p.x,p.y,10,6,nav(g,false)[cell(p.x,p.y)]?'#f47757':'#beff86','#29412a',1)
  let {x,y,angle}=linePreview
  line(x,y,x+Math.cos(angle)*73,y+Math.sin(angle)*73,'#f9ffac',4)
  for(let a of [-.55,.55])line(x+Math.cos(angle)*73,y+Math.sin(angle)*73,x+Math.cos(angle)*73-23*Math.cos(angle+a),y+Math.sin(angle)*73-23*Math.sin(angle+a),'#f9ffac',4)
 }
 if(picked.size&&ghost&&!mode&&!box&&inView(ghost,0)){
  let aim=hitObject(ghost,true)
  if(aim)oval(aim.x,aim.y,32,15,'#ff684d',2/Z)
  else if(!overWater(ghost.x,ghost.y))for(let p of slots(chosen(),ghost,formation)){
   if(!nav(g,false)[cell(p.x,p.y)])oval(p.x,p.y,9,5,advance?'#ffbf66':'#e0ffbabb',1.6/Z)
  }
 }
 if(picked.size){
  c.save();c.setLineDash([7/Z,6/Z])
  let first=chosen()[0]
  if(first){
   c.beginPath();c.moveTo(first.x,first.y)
   const waypoints=[...first.path]
   if(first.via)waypoints.push(...first.via,first.home)
   for(let job of first.jobs)waypoints.push(...(job.via||[]),job)
   for(let p of [...waypoints,...(first.patrol||[])])c.lineTo(p.x,p.y)
   c.lineWidth=1.8/Z;c.strokeStyle='#ffefafd4';c.stroke()
   for(let u of chosen())if(u.cmd==='move'||u.cmd==='advance')oval(u.home.x,u.home.y,9,5,'#ffe6a3',1.6/Z)
  }
  c.restore()
 }
 for(let b of g.b){
  if(!visible(b)||!inView(b,245))continue
  if(mode==='place'&&defenses[pick]?.range&&fortRange(b)>0){
   let r=fortRange(b);oval(b.x,b.y,r,r,b.red?'#df463130':'#ffcf6030');oval(b.x,b.y,r,r,'#ffe4a7a0',2)
  }
  list.push({y:b.k===16?b.y-24:b.y,draw:()=>structure(b)})
  if(b.active&&labor[b.k]&&![9,15].includes(b.k)&&Z>.38){
   let hall=g.seat(b.red)
   if(!hall)continue
   for(let i=0;i<labor[b.k];i++){
    let f=(time/(dist(hall,b)/36+3)+b.id*.56+i*.73)%2,t=Math.abs(f-1)
    let x=hall.x+(b.x-hall.x)*t,y=hall.y+38+(b.y-hall.y-17)*t+Math.sin(t*5+i)*10
    list.push({y,draw:()=>{shadow(x,y,15);stamp(sheets.people[12+(b.id+i)%4],x,y+1+Math.sin(time*10+i),25,27,Math.sign((b.x-hall.x)*(f-1)))}})
   }
  }
 }
 for(let u of g.u)if(visible(u)&&inView(u))list.push({y:u.y+(u.garrison?130:0),draw:()=>person(u)})
 for(let cart of g.carts||[])if(inView(cart)&&visible(cart)){
  let {x,y,face,cargo}=cart
  list.push({y,draw:()=>{
   shadow(x,y,22);stamp(sheets.people[12],x,y,27,31,face||1)
   stamp(sheets.icons[cargo],x,y-32,18,18)
  }})
 }
 drawInDepth(list)
 fogLayer()
 if(g.rally)banner(g.rally.x,g.rally.y,bannerColor(),46)
 for(let f of g.fx)drawEffect(f)
 for(let i=0;i<5;i++){
  let x=(time*42+i*43+320)%MW,y=1060+Math.sin(time*.3+i)*32+i*11,d=5*Math.sin(time*5+i)
  line(x-7,y+d,x,y,'#232016b8',2);line(x,y,x+8,y+d,'#232016b8',2)
 }
 if(mode==='volley'&&ghost)oval(ghost.x,ghost.y,110,110,'#f8da8666')
 if(mode==='place'){
  drawBuildSites()
  if(start)oval(start.x,start.y,10,10,'#ffe289')
  if(ghost){
   let {x,y}=ghost,w=sizes[pick]||42,color=g.preview(pick,ghost,start)?'#b0fa78':'#ff5950'
   oval(x,y,w*.62,w*.34,color,4);c.globalAlpha=.77
   if(start)line(start.x,start.y,x,y,color,13)
   const range=defenses[pick]?.range
   if(range)oval(x,y,range,range,color,2)
   if(pick!==16)stamp(buildingSheet(pick),x,y+w*.18,w)
   c.globalAlpha=1
  }
  if(rejectedSite&&performance.now()<rejectedSite.until){
   const {x,y}=rejectedSite,r=9/Z
   for(const sign of [-1,1]){
    line(x-r,y-r*sign,x+r,y+r*sign,'#36100b',6/Z)
    line(x-r,y-r*sign,x+r,y+r*sign,'#ff5950',3/Z)
   }
  }
 }
 if(g.config&&g.started){
  c.save();c.setTransform(D,0,0,D,0,0)
  let phase=(1-Math.cos(g.t*Math.PI/90))*.5
  c.fillStyle='rgba(9,20,64,'+phase*.21+')';c.fillRect(0,0,W,H);c.restore()
 }
 if(regions[regionId][5]===8||regionId===9){
  let snow=regionId!==9
  c.save();c.setTransform(D,0,0,D,0,0)
  for(let i=0;i<100;i++){
   let x=(i*319+time*27)%W,y=(i*179+time*(snow?35:320))%H
   line(x,y,x+(snow?1:3),y+(snow?1:10),'#e9f4ff99',snow?2:1)
  }
  c.restore()
 }
 if(box){
  c.setTransform(D,0,0,D,0,0)
  c.fillStyle='#8ceb8940';c.strokeStyle='#d8ffae';c.lineWidth=1.6
  for(let f of ['fillRect','strokeRect'])c[f](box.x,box.y,box.X-box.x,box.Y-box.y)
 }
}
