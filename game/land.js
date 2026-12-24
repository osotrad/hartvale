'use strict'
// The active match owns the navigation grid. Surveying another region is pure.
let MW=4480,MH=2560,center=1280,regionId=0,campCount=1,field
const crossings=[510,1280,2050],terrain=[]
const layouts=[0,0,0,2,1,1,3,2,1,0,3,0,3,1,2,3]
const layoutNames=[['River valley','وادي النهر'],['High frontier','التخوم العليا'],['Coastal pass','الممر الساحلي'],['Twin rivers','النهران']]
const river=y=>field.stream(y,0)
const overWater=(x,y)=>field.water(x,y)
// Equal lanes around the two settlements, with a different timber line in each pass.
for(let [x,y,w,h,s] of [
 [310,1070,175,168,4],[206,1430,105,230,5],[490,1628,190,90,5],[888,836,233,126,9],
 [1280,1050,127,74,6],[1470,1535,175,128,4],[858,1830,105,88,6],[1030,2100,185,94,5],
 [1505,420,151,197,9],[490,485,157,108,6],[1770,875,190,132,4],[1830,1770,147,96,9],
 [810,220,208,128,4],[650,2320,223,112,9],[1760,2300,140,95,6],[2100,160,142,112,5]
]){
 terrain.push({x,y,w,h,s},{x:MW-x,y:MH-y,w,h,s:s===6?4:s===5?6:s})
}
function wild(x,y,pad=0){
 return x<95+pad||y<105+pad||x>MW-95-pad||y>MH-105-pad||
 terrain.some(t=>((x-t.x)/(t.w+pad))**2+((y-t.y)/(t.h+pad))**2<=1)
}
function ground(p,pad=0){
 return p.y>field.shore(p.x)+pad&&field.channels.every((_,j)=>Math.abs(p.x-field.stream(p.y,j))>104+pad)&&!wild(p.x,p.y,pad)
}
function nearby(p,a,b){
 const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1)
 return {x:a.x+x*t,y:a.y+y*t}
}
function position(p,b){return b.k===16?nearby(p,b.a,b.b):b}
const radius=b=>b.k===16?11:b.k===12||b.k===0?66:sizes[b.k]*.33
const edge=(p,b)=>dist(p,position(p,b))-(b.k==null?0:radius(b))
const C=20
let NX,NY,total,baseGrid,offsets,seen,closed,prev,cost
const cell=(x,y)=>Math.floor(x/C)+Math.floor(y/C)*NX
const at=i=>({x:(i%NX+.5)*C,y:(Math.floor(i/NX)+.5)*C})
let maps=new WeakMap()
const originalGroves=terrain.map(t=>({...t}))
// Old saves store a boolean. Only new siege layouts reserve the entire ring.
const siegeLayout=2
function geography(id,camps,layout,fortified=false){
 const w=[4480,6160,5320,5880][layout],h=w*4/7,mid=h/2
 const lanes=(regions[id].slice(2,5)).map((y,i)=>{
  if(!layout)return y
  let v=layout===2?[980,1590,2490][i]+(y-[510,1280,2050][i])*.42:y*h/2560
  return Math.round(v/20)*20
 })
 const channels=[lanes]
 if(layout===3)channels.push(lanes.map((y,i)=>y+[180,-240,120][i]))
 function stream(y,j=0){
  let d=y-mid
  if(layout===3)return w/2+(j?675:-675)+118*Math.sin(d*.0031+j*3+id)+38*Math.sin(d*.0062)
  if(layout===1)return w/2+235*Math.sin(d*.0024+id)+54*Math.sin(d*.004)
  return w/2+(117+id%5*13)*Math.sin(d*.0049)+35*Math.sin(d*.009)
 }
 function shore(x){
  if(layout!==2)return 0
  return 103+Math.exp(-(((x-w/2)/1110)**2))*(520+91*Math.sin(x*.007+id))+36*Math.sin(x*.009)+16*Math.sin(x*.021)
 }
 function water(x,y){
  if(y<shore(x))return true
  for(let j=0;j<channels.length;j++)if(Math.abs(x-stream(y,j))<87&&!channels[j].some(a=>Math.abs(y-a)<54))return true
  return false
 }
 const estates=lanes.map((y,i)=>layout===3?{x:w/2+(i-1)*165,y:(y+channels[1][i])/2-35}:{x:stream(layout?y-84:y)+(i===1?-184:184),y:y-84})
 const woods=[]
 for(let [i,t] of originalGroves.entries()){
  let f=i>>1,dx=id?Math.sin(f*7+id*11)*160:0,dy=id?Math.cos(f*5+id*3)*170:0
  let x=t.x+(i%2?-dx:dx)+(i%2?w-4480:0),y=(t.y+(i%2?-dy:dy))*h/2560
  if(id&&((layout===0&&Math.abs(x-w/2)<440)||Math.abs(y-mid)<420&&Math.min(Math.abs(x-760),Math.abs(x-w+760))<530))continue
  if(camps>1&&x>w-1380&&(Math.abs(y-450)<510||Math.abs(y-h+450)<510))continue
  if(layout&&(y<shore(x)+t.h+30||channels.some((_,j)=>Math.abs(x-stream(y,j))<t.w+360)))continue
  // Reserve both tower pads and the entire curtain wall on siege starts.
  if(fortified&&Math.abs(x-(w-1255))<t.w+85&&Math.abs(y-mid)<t.h+400)continue
  if(fortified===siegeLayout&&Math.abs(x-(w-760))<t.w+550&&Math.abs(y-mid)<t.h+520)continue
  woods.push({...t,x,y})
 }
 if(layout===1){
  // Long ridges leave three defiles, with lateral routes between them.
  for(let side of [-1,1])for(let [i,y] of [0,...lanes].entries()){
   let end=lanes[i]??h
   for(let v=y+285;v<end-210;v+=160){
    woods.push({x:w/2+side*(970+94*Math.sin(v/225+id)),y:v,w:145,h:123,s:9})
   }
  }
 }
 if(layout===3)for(let y=240;y<h-175;y+=305){
  if(estates.every(e=>Math.abs(e.y-y)>280))woods.push({x:w/2+135*Math.sin(y/150),y,w:149,h:98,s:5})
 }
 return {id,layout,fortified,w,h,channels,stream,water,shore,woods,estates}
}
function selectRegion(id=0,camps=1,layout=0,fortified=false){
 if(field&&id===regionId&&camps===campCount&&layout===field.layout&&fortified===field.fortified)return
 regionId=id;campCount=camps
 field=geography(id,camps,layout,fortified)
 MW=field.w;MH=field.h;center=MH/2
 crossings.splice(0,3,...field.channels[0])
 terrain.splice(0,terrain.length,...field.woods)
 NX=MW/C;NY=MH/C;total=NX*NY
 offsets=[1,-1,NX,-NX,NX+1,NX-1,1-NX,-NX-1]
 baseGrid=new Uint8Array(total)
 seen=new Uint32Array(total);closed=new Uint32Array(total);prev=new Int32Array(total);cost=new Float64Array(total)
 for(let i=0;i<total;i++){let {x,y}=at(i);baseGrid[i]=+(wild(x,y,5)||overWater(x,y))}
 maps=new WeakMap()
}
function nav(g,red){
 let cache=maps.get(g)
 if(!cache||cache.rev!==g.rev){cache={rev:g.rev};maps.set(g,cache)}
 if(cache[red])return cache[red]
 let m=Int32Array.from(baseGrid)
 for(let b of g.b){
  if(b.k===15&&!!b.red===!!red&&!b.closed)continue
  let r=radius(b)+(b.k===16?7:5),a=b.a||b,e=b.b||b
  for(let y=Math.floor((Math.min(a.y,e.y)-r)/C);y<=Math.ceil((Math.max(a.y,e.y)+r)/C);y++)
   for(let x=Math.floor((Math.min(a.x,e.x)-r)/C);x<=Math.ceil((Math.max(a.x,e.x)+r)/C);x++){
    let i=y*NX+x,p=at(i)
    if(!baseGrid[i]&&dist(p,position(p,b))<=r)m[i]=!!b.red===!!red?1:b.id+1
   }
 }
 // Reject little pockets trapped between the edge of a forest and a new wall.
 // Keep locally accessible courtyards intact for defenders stationed inside.
 const seen=new Uint8Array(total),q=new Int32Array(total)
 for(let i=0;i<total;i++){
  if(m[i]===1||seen[i])continue
  let len=1;q[0]=i;seen[i]=1
  for(let j=0;j<len;j++)for(let d of [1,-1,NX,-NX]){
   let v=q[j]+d
   if(m[v]!==1&&!seen[v]){q[len++]=v;seen[v]=1}
  }
  if(len<14)for(let j=0;j<len;j++)m[q[j]]=1
 }
 return cache[red]=m
}
// Only soldiers use this overlay. Cart and construction routes stay independent.
const truceRadius=670
const protectedMaps=new WeakMap()
function troopGrid(g,red){
 const base=nav(g,red)
 if(!(g.truce>g.t))return base
 if(protectedMaps.has(base))return protectedMaps.get(base)
 const m=base.slice(),buffer=truceRadius+C*Math.SQRT1_2
 for(let i=0;i<m.length;i++)if(m[i]>1)m[i]=1
 for(const hall of g.b)if(isSeat(hall)&&hall.hp>0&&!!hall.red!==!!red){
  for(let y=Math.max(0,Math.floor((hall.y-buffer)/C));y<NY&&y*C<=hall.y+buffer;y++)
   for(let x=Math.max(0,Math.floor((hall.x-buffer)/C));x<NX&&x*C<=hall.x+buffer;x++){
    const i=y*NX+x
    if(dist(at(i),hall)<buffer)m[i]=1
   }
 }
 protectedMaps.set(base,m)
 return m
}
function free(m,p,limit=32){
 let start=cell(clamp(p.x,100,MW-100),clamp(p.y,100,MH-100))
 if(!m[start])return start
 for(let r=1;r<limit;r++){
  let closest=-1,min=Infinity
  for(let d=-r;d<=r;d++)for(let off of [d+r*NX,d-r*NX,d*NX+r,d*NX-r]){
   let i=start+off
   if(m[i]!==0||Math.abs(i%NX-start%NX)>r)continue
   let h=dist(p,at(i))
   if(h<min){closest=i;min=h}
  }
  if(closest>=0)return closest
 }
 return start
}
function clearLine(m,p,q){
 let i=cell(p.x,p.y),goal=cell(q.x,q.y)
 let dx=q.x-p.x,dy=q.y-p.y,sx=Math.sign(dx),sy=Math.sign(dy)
 let tx=dx?((Math.floor(p.x/C)+(dx>0?1:0))*C-p.x)/dx:Infinity
 let ty=dy?((Math.floor(p.y/C)+(dy>0?1:0))*C-p.y)/dy:Infinity
 for(let n=0;i!==goal&&n<NX+NY;n++){
  if(tx<ty){i+=sx;tx+=C/Math.abs(dx)}
  else {i+=sy*NX;ty+=C/Math.abs(dy)}
  if(m[i])return false
 }
 return i===goal
}
let run=0
function path(m,p,q){
 let end=free(m,q),start=free(m,p),goal=m[cell(q.x,q.y)]?at(end):{x:q.x,y:q.y}
 if(start===end||clearLine(m,p,goal))return [goal]
 // A* using octile distance, 8 neighbors and no cutting solid corners.
 const heap=[]
 function push(id,v){
  let i=heap.length
  while(i>0){
   let up=(i-1)>>1
   if(heap[up].v<=v)break
   heap[i]=heap[up];i=up
  }
  heap[i]={id,v}
 }
 function pop(){
  let best=heap[0].id,last=heap.pop()
  if(heap.length){
   let i=0
   while(i*2+1<heap.length){
    let k=i*2+1
    if(k+1<heap.length&&heap[k+1].v<heap[k].v)k++
    if(heap[k].v>=last.v)break
    heap[i]=heap[k];i=k
   }
   heap[i]=last
  }
  return best
 }
 run++;push(start,0);seen[start]=run;cost[start]=0
 while(heap.length){
  let i=pop()
  if(i===end){
   let reverse=[goal]
   while(prev[i]!==start){i=prev[i];reverse.push(at(i))}
   let result=[],a=p
   if(!clearLine(m,p,reverse[reverse.length-1]))result.push(a=at(start))
   for(let k=reverse.length-1;k>=0;){
    let j=k
    while(j>0&&clearLine(m,a,reverse[j-1]))j--
    result.push(a=reverse[j]);k=j-1
   }
   return result
  }
  if(closed[i]===run)continue
  closed[i]=run
  for(let d of offsets){
   let j=i+d
   if(m[j]===1||closed[j]===run)continue
   let diagonal=Math.abs(d)!==NX&&Math.abs(d)!==1
   if(diagonal){
    let row=Math.sign(d)*NX
    if(m[i+row]||m[j-row])continue
   }
   let next=cost[i]+(diagonal?1.414:1)+(m[j]>1?6:0)
   if(seen[j]===run&&cost[j]<=next)continue
   seen[j]=run;prev[j]=i;cost[j]=next
   let dx=Math.abs(j%NX-end%NX),dy=Math.abs((j/NX|0)-(end/NX|0))
   push(j,next+Math.max(dx,dy)+.414*Math.min(dx,dy))
  }
 }
 return []
}

// Trace one route for the company. Take the bridge chosen by the terrain planner,
// then give each file its own approach and exit before returning to formation.
function crossingOrders(g,units,destination,append){
 if(units.length<4)return
 const origin=u=>append&&u.cmd!=='guard'&&u.cmd!=='hold'?(u.jobs[u.jobs.length-1]||u.home):u
 const starts=units.map(origin)
 const from={x:0,y:0}
 for(let p of starts){from.x+=p.x/units.length;from.y+=p.y/units.length}
 const direction=Math.sign(destination.x-from.x)
 const spans=[]
 for(let [j,lanes] of field.channels.entries()){
  if((from.x-field.stream(from.y,j))*direction>=-115||
     (destination.x-field.stream(destination.y,j))*direction<=115)continue
  spans.push({j,lanes})
 }
 if(!spans.length)return
 if(direction<0)spans.reverse()
 const m=nav(g,units[0].red)
 const route=[from,...path(m,from,destination)]
 if(route.length<2)return
 const orders=new Map()
 for(let {j,lanes} of spans){
  let bridge=null
  for(let i=1;i<route.length&&!bridge;i++){
   let a=route[i-1],b=route[i]
   if((b.x-a.x)*direction<=0)continue
   for(let y of lanes){
    let x=field.stream(y,j),t=(x-a.x)/(b.x-a.x)
    if(t>=0&&t<=1&&Math.abs(a.y+(b.y-a.y)*t-y)<=62){bridge={x,y};break}
   }
  }
  if(!bridge)continue
  const {x,y}=bridge
  // Sort by lateral position to avoid swapping sides on the approach.
  let incoming=units.filter(u=>(origin(u).x-field.stream(origin(u).y,j))*direction<0)
  incoming.sort((a,b)=>origin(a).y-origin(b).y||a.id-b.id)
  for(let k=0;k<3;k++){
   let file=incoming.filter((_,i)=>Math.floor(i*3/incoming.length)===k)
   let v=y+(k-1)*32
   for(let u of file){
    let via=orders.get(u.id)||[]
    let start={x:x-direction*146,y:v},end={x:x+direction*146,y:v}
    if(m[cell(start.x,v)]||m[cell(end.x,v)])continue
    via.push({...start,direction},{...end,entry:start.x})
    orders.set(u.id,via)
   }
  }
 }
 return orders
}
