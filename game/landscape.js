'use strict'
// Rebuild the same landscape on every device. Only the visible part of the
// forest is submitted to the field renderer, even at maximum zoom.
// Separate seed for surface ornament. Neither grove placement nor gameplay
// consumes these samples. Paint into the reusable field, never per frame.
function fieldDetail(p){
 let state=74329+regionId*373
 const next=()=>((state=state*16807%2147483647)/2147483647)
 const patch=document.createElement('canvas')
 patch.width=patch.height=768
 const q=patch.getContext('2d')
 const snow=regions[regionId][5]===8
 const flowers=regionId===5?['#f07468','#ffbdaf']:['#f8df81','#fff7cf']
 for(let i=0;i<680;i++){
  const x=next()*768,y=next()*768,r=5+next()*24
  for(let j=0;j<13;j++){
   const a=x+(next()-.5)*r*2,b=y+(next()-.5)*r,h=1+next()*4
   q.fillStyle='#1c28165c';q.fillRect(a,b,3,1.3)
   q.beginPath();q.moveTo(a,b);q.lineTo(a-1,b-h);q.lineTo(a+1,b-1)
   q.lineTo(a+3,b-h*1.3);q.lineTo(a+2,b);q.fillStyle=j%2?'#293d1a88':'#ecde828c';q.fill()
   if(!snow&&i%14===0&&j%3===0){
    q.fillStyle=flowers[j%2];q.fillRect(a,b-h,2.8,2)
   }
  }
 }
 p.fillStyle=p.createPattern(patch,'repeat');p.fillRect(0,0,MW,MH)
 // Shared road texture for the two wheel tracks, with broken edges and stones.
 q.clearRect(0,0,768,768)
 for(let i=0;i<13000;i++){
  const x=next()*768,y=next()*768,w=next()*4+1
  q.fillStyle='#52301b66';q.fillRect(x,y,w,1.8)
  q.fillStyle='#ffefb690';q.fillRect(x-.5,y-1,w*.84,1.1)
 }
 return p.createPattern(patch,'repeat')
}
function riverDetail(p,stream){
 // Braided currents and gravel in the shallows, following the real channel.
 for(let bank of [-1,1]){
  for(let i=0;i<11;i++){
   p.beginPath()
   for(let y=-12;y<MH+12;y+=5){
    const d=bank*(77-i*5+Math.sin(.024*y+i*2)*3+Math.sin(.075*y+i)*1.7)
    p.lineTo(stream(y)+d,y)
   }
   p.lineWidth=i<2?3:1.4
   p.strokeStyle=i<2?'#d3f4d579':i%2?'#92e6d83d':'#073e5440';p.stroke()
  }
  for(let i=0;i<MH;i+=2){
   const y=i+Math.sin(i*77),x=stream(y)+bank*(84+Math.sin(i*2.75)*8),w=3+2*Math.sin(i*59)
   p.fillStyle='#24241c89';p.fillRect(x,y,w+1,3)
   p.fillStyle=i%6?'#b4af89':'#dfd7ad';p.fillRect(x-1,y-1,w,2)
  }
 }
}
let groves=[],surface,overview,atlas,paintedField,paintedScale,paintedShadows
function landscape(){
 const small=innerWidth<950
 const res=Math.min((small?[.5,.62,1.18]:[.6,.86,1.18])[graphics.resolution],4040/MW)
 // selectRegion replaces the field on changes to layout, camps or fortifications.
 if(paintedField===field&&paintedScale===res&&paintedShadows===graphics.shadows)return
 groves=[];let seed=591+regionId*491
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=(a,b)=>a+rnd()*(b-a)
 // Relinquish old map backing stores before allocating the next set.
 for(const old of [surface,overview,atlas])if(old)old.width=0
 surface=document.createElement('canvas')
 surface.width=Math.ceil(MW*res);surface.height=Math.ceil(MH*res)
 let p=surface.getContext('2d')
 p.scale(res,res)
 p.save()
 p.scale(.51,.47);p.fillStyle=p.createPattern(sheets.grass,'repeat')
 p.fillRect(0,0,MW/.39,MH/.36);p.restore()
 // Reuse the same soft shading at different radii without changing the seed.
 const pools=new Map()
 function pool(x,y,r,color){
  let tile=pools.get(color)
  if(!tile){
   tile=document.createElement('canvas');tile.width=tile.height=192
   const q=tile.getContext('2d'),shade=q.createRadialGradient(96,96,0,96,96,96)
   shade.addColorStop(0,color);shade.addColorStop(1,color.slice(0,7)+'00')
   q.fillStyle=shade;q.fillRect(0,0,192,192);pools.set(color,tile)
  }
  p.drawImage(tile,x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<490;i++)pool(rnd()*MW,rnd()*MH,pick(52,334),['#40633459','#ecb04a52','#96b14c70','#346a5252','#ffdc8152'][i%5])
 const gravel=fieldDetail(p)
 function trail(pts,width){
  function track(w,col){
   p.strokeStyle=col;p.lineWidth=w;p.lineCap='round';p.lineJoin='round'
   p.beginPath();p.moveTo(...pts[0])
   for(let i=1;i<pts.length-1;i++){
    let [x,y]=pts[i],[u,v]=pts[i+1];p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
   }
   p.lineTo(...pts[pts.length-1]);p.stroke()
  }
  for(let [w,col] of [[2.1,'#61432024'],[1.55,'#7d582e4f'],[1.22,'#b38149ad'],[1,'#daac73ed'],[.77,'#926133b5'],[.54,'#eac28bcc'],[.22,'#9d793a77'],[1.55,gravel]])track(w*width,col)
  p.save();p.globalAlpha=.31;p.strokeStyle=p.createPattern(sheets.grass,'repeat');p.lineWidth=width*1.24;p.stroke();p.restore()
 }
 for(let side of [0,1]){
  let x=side?MW-760:760,d=side?-1:1,j=side?field.channels.length-1:0
  for(let [i,y] of field.channels[j].entries()){
   let b=field.stream(y,j),f=i-1
   trail([[x,center+57],[x+111*d,center+50],[x+311*d,center+23],[x+519*d,center+f*47],[x+685*d,center+f*552],[b-545*d,y-18*f],[b-301*d,y+33*f],[b-165*d,y],[b,y]],21)
   if(!side&&field.layout===3){
    let far=field.channels[1][i],end=field.stream(far,1)
    trail([[b,y],[b+225,y],[MW/2,(y+far)/2],[end-225,far],[end,far]],23)
   }
  }
  trail([[x-325*d,center-331],[x-197*d,center-158],[x-146*d,center+4],[x,center+58],[x-134*d,center+142],[x-165*d,center+226],[x+125*d,center+310],[x+364*d,center+480]],13)
  trail([[x-280*d,center-84],[x-243*d,center-33],[x-135*d,center+17],[x-54*d,center+29]],12)
  pool(x,center+30,133,'#d7af709c')
 }
 // Match the previous speckle density with a single tiled draw. Advance
 // the same random stream so every tree, bridge and shore keeps its place.
 const grain=document.createElement('canvas')
 grain.width=grain.height=512
 const texture=grain.getContext('2d')
 const flecks=Math.round(88000*grain.width*grain.height/(MW*MH))
 for(let i=0;i<flecks;i++){
  texture.fillStyle=i%3?'#2a281611':'#fffad135'
  texture.fillRect(pick(0,grain.width),pick(0,grain.height),pick(1,5),pick(1,2))
 }
 for(let i=flecks*4;i<88000*4;i++)rnd()
 p.fillStyle=p.createPattern(grain,'repeat');p.fillRect(0,0,MW,MH)
 function plant(i,x,y,w,h=w){
  if(field.layout===2&&y<field.shore(x))return
  groves.push({i,x,y,w,h})
  if(w>54&&graphics.shadows){
   p.save();p.translate(x,y);p.transform(1,0,-.53,-.27,0,0)
   p.globalAlpha=.23;p.drawImage(silhouette(sheets.frontier[i]),-w*.5,-h*.86,w,h);p.restore()
  }
  p.globalAlpha=.58;p.drawImage(shade,x-w*.51,y-w*.21,w*1.26,w*.53);p.globalAlpha=1
 }
 for(let t of terrain){
  pool(t.x,t.y,Math.max(t.w,t.h)*1.5,'#30432ca8')
  for(let n=0;n<t.w*t.h/440;n++){
   let a=rnd()*tau,r=Math.sqrt(rnd()),x=t.x+Math.cos(a)*t.w*r,y=t.y+Math.sin(a)*t.h*r
   let i=rnd()>.72?(t.s===9?8:rnd()>.6?4:5):t.s
   let w=pick(60,114)*(i===9?1.45:1)
   plant(i,x,y,w,w*(i===4?1.3:1))
  }
 }
 for(let i=0;i<720;i++){
  let x=rnd()*MW,y=rnd()*MH
  if(i%2)x=(i%4===1?0:MW)+pick(-81,80)
  else y=(i%4===0?0:MH)+pick(-84,86)
  plant(i%7===0?9:i%5?4:5,x,y,pick(79,146))
 }
 for(let i=0;i<740;i++){
  let x=pick(100,MW-100),y=pick(120,MH-110)
  if(field.channels.every((_,j)=>Math.abs(x-field.stream(y,j))>133)&&Math.abs(y-center)>37)plant(i%4?7:8,x,y,pick(10,28))
 }
 for(let [j,crossings] of field.channels.entries()){
 const river=y=>field.stream(y,j)
 for(let [w,col] of [[202,'#47361960'],[184,'#424d35'],[162,'#94aa86'],[152,'#aacdb3'],[146,'#427e73'],[125,'#266e6b'],[92,'#175b62']]){
  p.beginPath()
  for(let y=-30;y<MH+45;y+=6)p.lineTo(river(y)+rnd()*5,y)
  p.strokeStyle=col;p.lineWidth=w;p.stroke()
 }
 // Layer river highlights over the current.
 for(let y=0;y<MH;y+=3){
  let x=river(y)
  p.globalAlpha=.32;p.drawImage(sheets.valley,50,55+y%305,66,4,x-69,y,138,4);p.globalAlpha=1
  for(let j of [-1,1]){
   if(!crossings.some(a=>Math.abs(a-y)<65)&&rnd()<.26)plant(rnd()>.33?10:7,x+j*pick(70,104),y,pick(23,67))
  }
 }
 riverDetail(p,river)
 for(let y of crossings){
  let x=river(y)
  p.save();p.translate(x,y);p.shadowColor='#14100999';p.shadowBlur=11;p.shadowOffsetY=15
  p.fillStyle='#583f29';p.fillRect(-143,-53,286,112)
  p.shadowBlur=0;p.shadowOffsetY=0
  for(let i=-140;i<140;i+=9){
   p.fillStyle='hsl(33 38% '+pick(43,64)+'%)';p.fillRect(i,-52,8.3,107)
   p.fillStyle='#fce6af6b';p.fillRect(i,-52,1.8,102)
   for(let j=0;j<22;j++){p.fillStyle=rnd()<.5?'#44271545':'#ffe4a932';p.fillRect(i+rnd()*7,pick(-51,49),1,pick(2,16))}
   p.fillStyle='#2f1e1b';for(let k of [-39,39])p.fillRect(i+2,k,2,2)
  }
  for(const a of [-1,1]){
   p.fillStyle='#26190742';p.fillRect(-140,a*21-4,283,8)
   p.fillStyle='#ffe6b548';p.fillRect(-140,a*21-4,283,1.5)
  }
  for(let j of [-48,48]){
   for(let i=-138;i<=140;i+=34){
    p.fillStyle='#442611';p.fillRect(i,j-20,8,26)
    p.fillStyle='#a1703a';p.fillRect(i,j-20,4,24)
    p.fillStyle='#312828';p.fillRect(i-1,j-9,10,4)
    p.fillStyle='#f1cb98';p.fillRect(i,j-22,8,5)
   }
   p.fillStyle='#482c16';p.fillRect(-145,j-15,290,6);p.fillStyle='#e7c38b';p.fillRect(-145,j-16,290,3)
  }
  p.restore()
 }
 }
 if(field.layout===2){
  // Sand bars follow the same shoreline that restricts movement and construction.
  for(let [offset,col] of [[37,'#877642'],[26,'#ceb878'],[12,'#ead195'],[0,'#e9f0dc'],[-7,'#70b4ac'],[-29,'#388993'],[-67,'#206276'],[-118,'#16475d']]){
   p.beginPath();p.moveTo(0,0)
   for(let x=0;x<MW+6;x+=5)p.lineTo(x,Math.max(0,field.shore(x)+offset+rnd()*6))
   p.lineTo(MW,0);p.closePath();p.fillStyle=col;p.fill()
  }
  for(let i=0;i<2700;i++){
   let x=pick(0,MW),y=rnd()*field.shore(x)
   p.fillStyle=i%2?'#d1faf238':'#103e5644';p.fillRect(x,y,pick(3,28),pick(1,3))
  }
  for(let i=0;i<90;i++){
   let x=pick(160,MW-160),y=field.shore(x)+pick(9,30)
   if(Math.abs(x-river(y))>150)plant(i%3?8:7,x,y,pick(12,45))
  }
 }
 if(regionId){
  p.fillStyle=['transparent','#ecb25324','#1233083d','#23566840','#77544433','#d3bc5842','#81787158','#51a5c136','#e2edf9a1'][regions[regionId][5]]
  p.fillRect(0,0,MW,MH)
 }
 groves.sort((a,b)=>a.y-b.y)
 // One terrain-only level for distant views. Keep mutable objects, orders,
 // ownership and fog out of it. Use a small copy for frequent map updates.
 overview=document.createElement('canvas');overview.width=2240;overview.height=1280
 const ctx=overview.getContext('2d',{alpha:false})
 ctx.scale(overview.width/MW,overview.height/MH);ctx.drawImage(surface,0,0,MW,MH)
 for(const t of groves)ctx.drawImage(sheets.frontier[t.i],t.x-t.w*.5,t.y-.87*t.h,t.w,t.h)
 atlas=document.createElement('canvas');atlas.width=672;atlas.height=384
 atlas.getContext('2d').drawImage(overview,0,0,atlas.width,atlas.height)
 paintedField=field;paintedScale=res;paintedShadows=graphics.shadows
}
function banner(x,y,col,h=58){
 line(x,y,x,y-h,'#3d2411',4);line(x-1,y,x-1,y-h,'#e1b46a',1.6)
 const w=h*.56,t=y-h+3,clock=graphics.reduced?0:time
 const wave=i=>Math.sin(i*.16-clock*4)*i*.09
 c.save()
 const folds=c.createLinearGradient(x,0,x+w,0)
 for(let j=0;j<=8;j++)folds.addColorStop(j/8,'rgba(13,16,41,'+(.2+.18*Math.sin(j*.92-clock*4))+')')
 c.beginPath()
 for(let j=0;j<=18;j++){const i=w*j/18;c.lineTo(x+i,t+wave(i))}
 for(let j=18;j>=0;j--){const i=w*j/18;c.lineTo(x+i,t+h*.32+wave(i))}
 c.closePath();c.fillStyle=col;c.fill();c.fillStyle=folds;c.fill()
 c.strokeStyle='#f7d28b';c.lineWidth=1.2;c.stroke()
 c.translate(x+w*.4,t+h*.16+wave(w*.4));c.scale(h/58,h/58)
 // Gilt crown embroidered on each standard.
 c.beginPath();c.moveTo(-5,3);c.lineTo(-7,-4);c.lineTo(-2,-1);c.lineTo(0,-6)
 c.lineTo(2,-1);c.lineTo(7,-4);c.lineTo(5,3);c.closePath()
 c.fillStyle='#ffe598';c.fill();c.fillRect(-5,4,10,1)
 c.restore()
 oval(x,y-h,3,3,'#ffd78e')
}
// Trees are already sorted. Merge visible trees with moving objects, keeping
// the previous tree-first order at equal depth without allocating a draw per tree.
function drawInDepth(list,flat=false){
 list.sort((a,b)=>a.y-b.y)
 if(flat){
  for(const item of list)item.draw()
  return
 }
 let i=0
 const dx=W/Z*.5+165,dy=H/Z*.5+165
 for(const t of groves){
  if(t.y<=cam.y-dy)continue
  if(t.y>=cam.y+dy)break
  if(Math.abs(cam.x-t.x)>=dx)continue
  while(i<list.length&&list[i].y<t.y)list[i++].draw()
  stamp(sheets.frontier[t.i],t.x,t.y+t.h*.13,t.w,t.h)
 }
 while(i<list.length)list[i++].draw()
}
function useOverview(){
 // Keep full, depth-sorted canopies when inspecting the village up close.
 return Z<=(graphics.resolution===0||adaptiveField.level?1.02:graphics.resolution===1 ? .62 : .46)
}
function blitView(image){
 // Clip in world space, not CSS pixels. Preserve the exact camera transform
 // across fractional zoom, map edges and high density displays.
 const w=W/Z,h=H/Z,x=cam.x-w/2,y=cam.y-h/2
 const sx=image.width/MW,sy=image.height/MH
 c.drawImage(image,x*sx,y*sy,w*sx,h*sy,x,y,w,h)
}
// Rasterize labels outside the frame loop. Changing the field canvas font
// mid-pan can force a synchronous layout of the overlaid touch controls.
let estateSigns=[]
function prepareEstateSigns(){
 estateSigns=estateNames.map((name,i)=>{
  const tile=document.createElement('canvas')
  tile.width=462;tile.height=87
  const p=tile.getContext('2d')
  p.scale(3,3);p.fillStyle='#112031df';p.fillRect(0,0,154,29)
  p.font='bold 17px '+L('Georgia','naskh');p.textAlign='center'
  p.fillStyle='#fff1c2';p.fillText(tr(name),77,20)
  const icon=textureCanvas(128,q=>{
   q.imageSmoothingQuality='high';q.drawImage(sheets.icons[estateRes[i]],0,0,128,128)
  })
  return {tile,icon}
 })
}
function scenery(list,flat){
 blitView(flat?overview:surface)
 const halfW=W/Z*.5+26,halfH=H/Z*.5+4
 if(!graphics.reduced&&!flat&&field.layout===2&&cam.y-H/Z/2<800){
  for(let i=0;i<240;i++){
   let x=i*31%MW,y=field.shore(x)-12-((i*109+time*7)%103)
   if(y>0&&Math.abs(cam.x-x)<halfW&&Math.abs(cam.y-y)<halfH)line(x,y,x+17+6*Math.sin(i+time),y-2,'#c3f9ff61',2)
  }
 }
 if(!graphics.reduced&&!flat)for(let [j,crossings] of field.channels.entries())if(Math.abs(cam.x-field.stream(center,j))<W/Z/2+630){
  const river=y=>field.stream(y,j)
  if(Z>.5)for(const y of crossings){
   if(Math.abs(cam.y-y)>halfH+110)continue
   for(const bank of [-1,1])for(let i=0;i<4;i++){
    const f=(time*.49+i/4)%1,Y=y+65+f*59,x=river(Y)+bank*(40+Math.sin(i*4)*7)
    c.beginPath();c.moveTo(x-9,Y)
    c.quadraticCurveTo(x,Y+f*9,x+7+f*9,Y-1)
    c.strokeStyle='rgba(215,253,240,'+(.5*(1-f))+')';c.lineWidth=1.45;c.stroke()
   }
  }
  for(let i=0;i<330;i++){
   let y=(i*181+time*31)%MH,x=river(y)+Math.sin(i*47)*59
   if(Math.abs(cam.x-x)<halfW&&Math.abs(cam.y-y)<halfH&&y>field.shore(x)&&!crossings.some(a=>Math.abs(a-y)<68))line(x,y,x+5+Math.sin(i)*4,y-.5,'rgba(217,255,248,'+(.27+.25*Math.sin(time*3+i))+')',1.65)
  }
 }
 for(let [i,e] of g.estates.entries()){
  if(!inView(e,210))continue
  const owner=g.estateClaimant(e)
  let col=e.owner>0?bannerColor():e.owner<0?factionColor(owner||true):'#dfc488'
  oval(e.x,e.y,118,118,col+'23');oval(e.x,e.y,118,118,col+'b9',2)
  list.push({y:e.y,draw:()=>{
   shadow(e.x,e.y,70);stamp(estateSigns[i].icon,e.x,e.y+5,46)
   banner(e.x-29,e.y,col,84)
   c.drawImage(estateSigns[i].tile,e.x-77,e.y+16,154,29)
   if(e.meter)bar(e.x,e.y+44,Math.abs(e.meter),1,e.meter<0&&(owner||true),138)
  }})
 }
 for(let b of g.b)if(visible(b)&&b.k!==16&&inView(b,230)){
  const r=sizes[b.k]*(isSeat(b)?.89:.67)
  if(isSeat(b))c.drawImage(courtyard,b.x-r,b.y-r*.6,2*r,r*1.24)
  shadow(b.x,b.y,sizes[b.k]*1.18)
 }
 for(let b of g.b)if(visible(b)&&isSeat(b)&&inView(b,450)){
  let side=b.red?-1:1
  for(let [i,dx,dy,w] of [[15,-270,175,65],[15,-329,119,42],[14,-64,70,73]]){
   let x=b.x+dx*side,y=b.y+dy
   list.push({y,draw:()=>{shadow(x,y-w*.09,w);stamp(sheets.frontier[i],x,y,w,w,side)}})
  }
 }
}
function inView(p,margin=110){return Math.abs(cam.x-p.x)<W/Z*.5+margin&&Math.abs(cam.y-p.y)<H/Z*.5+margin}

// The survey uses the same geographic model as the game without loading a new realm.
function survey(canvas,f,rivals){
 const p=canvas.getContext('2d'),scale=canvas.width/f.w
 p.scale(scale,scale)
 let seed=4317+f.id*7
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 p.drawImage(sheets.grass,0,0,f.w,f.h)
 p.fillStyle=['#6d7f3673','#8b6b3480','#80784252','#38544965'][f.layout]
 p.fillRect(0,0,f.w,f.h)
 if(regions[f.id][5]===8){p.fillStyle='#dee9f1a1';p.fillRect(0,0,f.w,f.h)}
 const stroke=(color,width)=>{p.strokeStyle=color;p.lineWidth=width;p.stroke()}
 for(let [j,lanes] of f.channels.entries()){
  p.beginPath()
  for(let y=0;y<=f.h;y+=10)p.lineTo(f.stream(y,j),y)
  stroke('#434a2b',222);stroke('#b2b876',193);stroke('#57adaa',160);stroke('#145367',125)
  for(let y of lanes){
   let x=f.stream(y,j)
   p.fillStyle='#45321f';p.fillRect(x-140,y-51,280,102)
   p.fillStyle='#c09a61';for(let i=-130;i<130;i+=23)p.fillRect(x+i,y-40,19,80)
  }
 }
 if(f.layout===2){
  p.beginPath();p.moveTo(0,0)
  for(let x=0;x<=f.w;x+=10)p.lineTo(x,f.shore(x))
  p.lineTo(f.w,0);p.closePath();stroke('#debe80',85);stroke('#b6e4cf',40)
  const sea=p.createLinearGradient(0,0,0,750)
  sea.addColorStop(0,'#143f5b');sea.addColorStop(1,'#34878e')
  p.fillStyle=sea;p.fill()
 }
 for(let t of f.woods){
  for(let i=0;i<30;i++){
   let a=rnd()*Math.PI*2,r=Math.sqrt(rnd()),x=t.x+Math.cos(a)*r*t.w,y=t.y+Math.sin(a)*r*t.h,w=88+rnd()*80
   p.drawImage(sheets.frontier[t.s],x-w/2,y-w*.68,w,w)
  }
 }
 let shade=p.createRadialGradient(f.w/2,f.h/2,f.h*.24,f.w/2,f.h/2,f.w*.58)
 shade.addColorStop(0,'#00000000');shade.addColorStop(1,'#041928b8')
 p.fillStyle=shade;p.fillRect(0,0,f.w,f.h)
 function token(x,y,color,img,size){
  let r=size/scale
  p.beginPath();p.arc(x,y,r,0,Math.PI*2)
  p.fillStyle=color;p.fill();stroke('#19170d',5/scale);stroke('#f6db92',2/scale)
  p.drawImage(img,x-r*.9,y-r*.93,r*1.8,r*1.8)
 }
 f.estates.forEach((e,i)=>token(e.x,e.y,'#694b20',sheets.icons[estateRes[i]],19))
 token(760,f.h/2,'#17497c',sheets.frontier[0],32)
 for(let i=0;i<rivals;i++)token(f.w-760,[f.h/2,450,f.h-450][i],factionColor(i+1),sheets.frontier[1],32)
}
