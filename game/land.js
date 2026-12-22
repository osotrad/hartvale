'use strict'
const MW=4480,MH=2560,center=1280, crossings=[510,1280,2050]
let regionId=0
const river=y=>MW/2+(117+regionId%5*13)*Math.sin((y-center)*.0049)+35*Math.sin((y-center)*.009)
const overWater=(x,y)=>Math.abs(x-river(y))<87&&!crossings.some(a=>Math.abs(y-a)<54)
const terrain=[]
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
function ground(p,pad=0){return Math.abs(p.x-river(p.y))>104+pad&&!wild(p.x,p.y,pad)}
function nearby(p,a,b){
 const x=b.x-a.x,y=b.y-a.y,t=clamp(((p.x-a.x)*x+(p.y-a.y)*y)/(x*x+y*y||1),0,1)
 return {x:a.x+x*t,y:a.y+y*t}
}
function position(p,b){return b.k===16?nearby(p,b.a,b.b):b}
const radius=b=>b.k===16?11:b.k===12||b.k===0?66:sizes[b.k]*.33
const edge=(p,b)=>dist(p,position(p,b))-(b.k==null?0:radius(b))
const C=20,NX=MW/C,NY=MH/C,total=NX*NY
const cell=(x,y)=>Math.floor(x/C)+Math.floor(y/C)*NX
const at=i=>({x:(i%NX+.5)*C,y:(Math.floor(i/NX)+.5)*C})
const baseGrid=new Uint8Array(total)
for(let i=0;i<total;i++){
 let {x,y}=at(i)
 if(wild(x,y,5)||overWater(x,y))baseGrid[i]=1
}
// Static terrain plus a cheap, invalidated overlay for the two factions.
// Enemy defenses are expensive but traversable in the planner. Troops must
// destroy the obstruction before passing it in the actual simulation.
let maps=new WeakMap()
const originalGroves=terrain.map(t=>({...t}))
let campCount=1
function selectRegion(id=0,camps=1){
 if(id===regionId&&camps===campCount)return
 campCount=camps
 regionId=id
 crossings.splice(0,3,...regions[id].slice(2,5))
 terrain.length=0
 for(let [i,t] of originalGroves.entries()){
  let f=i>>1,dx=id?Math.sin(f*7+id*11)*160:0,dy=id?Math.cos(f*5+id*3)*170:0
  let x=t.x+(i%2?-dx:dx),y=t.y+(i%2?-dy:dy)
  if(id&&(Math.abs(x-MW/2)<440||Math.abs(y-center)<420&&Math.min(Math.abs(x-760),Math.abs(x-MW+760))<530))continue
  if(camps>1&&x>MW-1380&&(Math.abs(y-450)<510||Math.abs(y-2110)<510))continue
  terrain.push({...t,x,y})
 }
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
function free(m,p){
 let start=cell(clamp(p.x,100,MW-100),clamp(p.y,100,MH-100))
 if(!m[start])return start
 for(let r=1;r<32;r++){
  let closest=-1,min=Infinity
  for(let d=-r;d<=r;d++)for(let off of [d+r*NX,d-r*NX,d*NX+r,d*NX-r]){
   let i=start+off
   if(m[i]!==0)continue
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
const offsets=[1,-1,NX,-NX,NX+1,NX-1,1-NX,-NX-1]
const seen=new Uint32Array(total),closed=new Uint32Array(total),prev=new Int32Array(total),cost=new Float64Array(total)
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
