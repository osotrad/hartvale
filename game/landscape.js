'use strict'
// Rebuild the same landscape on every device. Only the visible part of the
// forest is submitted to the field renderer, even at maximum zoom.
let groves=[],surface,atlas
function landscape(){
 groves=[];let seed=591+regionId*491
 const rnd=()=>((seed=seed*16807%2147483647)/2147483647)
 const pick=(a,b)=>a+rnd()*(b-a)
 surface=document.createElement('canvas')
 const res=innerWidth<950?.61:.86
 surface.width=Math.ceil(MW*res);surface.height=Math.ceil(MH*res)
 let p=surface.getContext('2d')
 p.scale(res,res)
 p.save()
 p.scale(.51,.47);p.fillStyle=p.createPattern(sheets.grass,'repeat')
 p.fillRect(0,0,MW/.39,MH/.36);p.restore()
 function pool(x,y,r,color){
  let g=p.createRadialGradient(x,y,0,x,y,r)
  g.addColorStop(0,color);g.addColorStop(1,color.slice(0,7)+'00')
  p.fillStyle=g;p.fillRect(x-r,y-r,r*2,r*2)
 }
 for(let i=0;i<490;i++)pool(rnd()*MW,rnd()*MH,pick(52,334),['#40633459','#ecb04a52','#96b14c70','#346a5252','#ffdc8152'][i%5])
 function trail(pts,width){
  function track(w,col){
   p.strokeStyle=col;p.lineWidth=w;p.lineCap='round';p.lineJoin='round'
   p.beginPath();p.moveTo(...pts[0])
   for(let i=1;i<pts.length-1;i++){
    let [x,y]=pts[i],[u,v]=pts[i+1];p.quadraticCurveTo(x,y,(x+u)/2,(y+v)/2)
   }
   p.lineTo(...pts[pts.length-1]);p.stroke()
  }
  for(let [w,col] of [[2,'#82552c1c'],[1.6,'#8c6f3e32'],[1.28,'#f0bd6a51'],[1,'#d8b078cf'],[.68,'#f9d79aaa'],[.34,'#b19a61aa']])track(w*width,col)
  p.save();p.globalAlpha=.31;p.strokeStyle=p.createPattern(sheets.grass,'repeat');p.lineWidth=width*1.24;p.stroke();p.restore()
 }
 for(let side of [0,1]){
  let x=side?MW-760:760,d=side?-1:1
  for(let [i,y] of crossings.entries()){
   let b=river(y),f=(i-1)*1
   trail([[x,1337],[x+111*d,1330],[x+311*d,1303],[x+519*d,1280+f*47],[x+685*d,1280+f*552],[b-545*d,y-18*f],[b-301*d,y+33*f],[b-165*d,y],[b,y]],21)
  }
  trail([[x-325*d,949],[x-197*d,1122],[x-146*d,1284],[x,1338],[x-134*d,1422],[x-165*d,1506],[x+125*d,1590],[x+364*d,1760]],13)
  trail([[x-280*d,1196],[x-243*d,1247],[x-135*d,1297],[x-54*d,1309]],12)
  pool(x,center+30,133,'#d7af709c')
 }
 for(let i=0;i<88000;i++){
  let x=pick(0,MW),y=pick(0,MH)
  p.fillStyle=i%3?'#2a281611':'#fffad135';p.fillRect(x,y,pick(1,5),pick(1,2))
 }
 function plant(i,x,y,w,h=w){
  groves.push({i,x,y,w,h})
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
  if(Math.abs(x-river(y))>133&&Math.abs(y-center)>37)plant(i%4?7:8,x,y,pick(10,28))
 }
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
  for(let j of [-48,48]){
   for(let i=-138;i<=140;i+=34){
    p.fillStyle='#442611';p.fillRect(i,j-20,8,26)
    p.fillStyle='#f1cb98';p.fillRect(i,j-22,8,5)
   }
   p.fillStyle='#482c16';p.fillRect(-145,j-15,290,6);p.fillStyle='#e7c38b';p.fillRect(-145,j-16,290,3)
  }
  p.restore()
 }
 if(regionId){
  p.fillStyle=['transparent','#ecb25324','#1233083d','#23566840','#77544433','#d3bc5842','#81787158','#51a5c136','#e2edf9a1'][regions[regionId][5]]
  p.fillRect(0,0,MW,MH)
 }
 groves.sort((a,b)=>a.y-b.y)
 atlas=document.createElement('canvas');atlas.width=672;atlas.height=384
 let ctx=atlas.getContext('2d')
 ctx.scale(.15,.15);ctx.drawImage(surface,0,0,MW,MH)
 for(let t of groves)ctx.drawImage(sheets.frontier[t.i],t.x-t.w*.5,t.y-.85*t.h,t.w,t.h)
}
function banner(x,y,col,h=58){
 line(x,y,x,y-h,'#3d2411',4);line(x-1,y,x-1,y-h,'#e1b46a',1.6)
 let w=h*.55,t=y-h+3
 c.beginPath();c.moveTo(x,t)
 for(let i=0;i<=w;i+=2)c.lineTo(x+i,t+Math.sin(i*.19-time*4)*i*.1)
 for(let i=w;i>=0;i-=2)c.lineTo(x+i,t+h*.29+Math.sin(i*.19-time*4)*i*.1)
 c.closePath();c.fillStyle=col;c.fill();c.strokeStyle='#e2bc68';c.lineWidth=1;c.stroke()
 oval(x,y-h,3,3,'#ffd78e')
}
function scenery(list){
 c.drawImage(surface,0,0,MW,MH)
 for(let t of groves)if(inView(t,165))list.push({y:t.y,draw:()=>stamp(sheets.frontier[t.i],t.x,t.y+t.h*.13,t.w,t.h)})
 if(Math.abs(cam.x-MW/2)<W/Z/2+270){
  for(let i=0;i<330;i++){
   let y=(i*181+time*31)%MH,x=river(y)+Math.sin(i*47)*59
   if(!crossings.some(a=>Math.abs(a-y)<68))line(x,y,x+5+Math.sin(i)*4,y-.5,'rgba(217,255,248,'+(.27+.25*Math.sin(time*3+i))+')',1.65)
  }
 }
 for(let [i,e] of g.estates.entries()){
  if(!inView(e,210))continue
  let col=e.owner>0?bannerColor():e.owner<0?'#bd3427':'#dfc488'
  oval(e.x,e.y,118,118,col+'23');oval(e.x,e.y,118,118,col+'b9',2)
  list.push({y:e.y,draw:()=>{
   shadow(e.x,e.y,70);stamp(sheets.icons[estateRes[i]],e.x,e.y+5,46)
   banner(e.x-29,e.y,col,84)
   c.font='bold 17px '+L('Georgia','naskh');c.textAlign='center'
   c.fillStyle='#112031df';c.fillRect(e.x-77,e.y+16,154,29)
   c.fillStyle='#fff1c2';c.fillText(tr(estateNames[i]),e.x,e.y+36)
   if(e.meter)bar(e.x,e.y+44,Math.abs(e.meter),1,e.meter<0,138)
  }})
 }
 for(let b of g.b)if(visible(b)&&b.k!==16&&inView(b,230)){
  shadow(b.x,b.y,sizes[b.k]*1.18)
  if(isSeat(b)&&b.lv===3)c.drawImage(square,b.x-131,b.y-83,262,161)
 }
 for(let b of g.b)if(visible(b)&&isSeat(b)&&inView(b,450)){
  let side=b.red?-1:1
  for(let [i,dx,dy,w] of [[15,-270,175,65],[15,-329,119,42],[14,-64,70,73]]){
   let x=b.x+dx*side,y=b.y+dy+3*Math.sin(time*.45+dx)
   list.push({y,draw:()=>{shadow(x,y,w);stamp(sheets.frontier[i],x,y,w,w,side)}})
  }
 }
}
function inView(p,margin=110){return Math.abs(cam.x-p.x)<W/Z*.5+margin&&Math.abs(cam.y-p.y)<H/Z*.5+margin}
