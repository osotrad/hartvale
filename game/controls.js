'use strict'
let picked=new Set(),box=null,boxTool=false,formation=0,advance=false,additive=false,queuing=false
let extraOrders=false
let patrol=false,deployLine=false,linePreview=null
// A filter only changes command recipients. Preserve the original selection,
// without overwriting a saved group or admitting fresh recruits.
let companyIds=new Set(),activeKind=-1
function company(){return g.soldiers.filter(u=>companyIds.has(u.id))}
function filterCompany(kind){
 let members=company().filter(u=>kind===-1||u.kind===kind)
 if(!members.length)return
 activeKind=kind
 picked=new Set(members.map(u=>u.id))
 deployLine=advance=patrol=false;linePreview=null
 updateSquad()
}
function dragOrder(v,x,y){
 let a=point(v.sx,v.sy),b=point(x,y)
 return {x:(a.x+b.x)/2,y:(a.y+b.y)/2,width:clamp(Math.round(dist(a,b)/32)+1,1,picked.size),angle:Math.atan2(b.y-a.y,b.x-a.x)-Math.PI/2}
}
function garrisonAt(fort){
 let archers=chosen().filter(u=>postArcher(u)&&u.post!==fort.id)
 let seats=postSlots(fort)-g.u.filter(u=>u.hp>0&&u.post===fort.id).length
 if(!archers.length||seats<=0){notice(L('Needs archers and an empty post','يلزم رماة وموقع شاغر'));return}
 for(let u of archers.slice(0,seats)){
  let p=at(free(nav(g,false),position(u,fort)))
  if(g.blocksOrder(p,'move')){announce();return}
  g.issue(u,{...p,cmd:'move',post:fort.id})
 }
 notice(L('Archers moving to the parapet','يتقدّم الرماة نحو الشرفات'))
}
let previousTap=null,drag='',touches=new Map(),holdTimer,keys=new Set(),lastGroup={}
function chosen(){return g.soldiers.filter(u=>picked.has(u.id))}
function withinBox(u){
 if(!box||u.red)return false
 let x=W/2+(u.x-cam.x)*Z,y=H/2+(u.y-17-cam.y)*Z
 return (x-box.x)*(x-box.X)<=0&&(y-box.y)*(y-box.Y)<=0
}
function selectUnits(units,add=false){
 if(extraOrders)toggleOrders(false)
 let next=add?new Set(company().map(u=>u.id)):new Set()
 for(let u of units){
  if(add&&units.length===1&&next.has(u.id))next.delete(u.id)
  else next.add(u.id)
 }
 picked=next;companyIds=new Set(next);activeKind=-1
 deployLine=false;linePreview=null;boxTool=false;advance=false;patrol=false
 if(!picked.size){additive=false;queuing=false}
 if(mode)cancel()
 updateSquad()
}
function toggleOrders(open){
 extraOrders=open
 const drawer=$('extraOrders')
 if(!drawer)return
 drawer.hidden=!open
 $('squad').querySelector('[data-a=extras]').setAttribute('aria-expanded',String(open))
 if(open)drawer.querySelector('.ranks [aria-pressed=true]')?.scrollIntoView({inline:'nearest',block:'nearest'})
}
function orderIcon(path){
 return '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="'+path+'"/></svg>'
}
function updateSquad(){
 let us=chosen()
 if(us.length!==picked.size)picked=new Set(us.map(u=>u.id))
 if(!us.length&&activeKind!==-1&&company().length){filterCompany(-1);return}
 let on=!!us.length,el=$('squad')
 document.body.classList.toggle('commanding',on)
 const select=document.querySelector('[data-a=select]')
 select.classList.toggle('active',boxTool)
 if(select.getAttribute('aria-pressed')!==String(boxTool))select.setAttribute('aria-pressed',String(boxTool))
 if(el.hidden===on)el.hidden=!on
 updateTeams()
 if(!on){extraOrders=false;if(el.dataset.state)el.dataset.state='';return}
 let members=company(),counts=troopNames.map(()=>0)
 for(let u of members)counts[u.kind]++
 const labels={
  center:L('Center on selection','توسيط الكاميرا على القوات المحددة')+' · '+counted(us.length,'soldier'),
  face:L('Draw front rank','رسم الصف الأمامي'),
  retreat:L('Retreat to the keep','الانسحاب إلى القلعة'),
  advance:tr('Attack move'),
  extras:L('More orders','المزيد من الأوامر'),
  clear:L('Clear selection','إلغاء التحديد')
 }
 let button=(t,a,on=false)=>{
  let label=labels[a],attrs=label?' title="'+label+'" aria-label="'+label+'"':''
  if(a==='extras')attrs+=' aria-controls="extraOrders"'
  if(['advance','hold','patrol','shift','face'].includes(a))attrs+=' aria-pressed="'+on+'"'
  return '<button data-a="'+a+'" class="'+(on?'lit':'')+'"'+attrs+'>'+t+'</button>'
 }
 const clear=orderIcon('M5 5l14 14M5 19 19 5')
 const face=orderIcon('M2 12h20M7 7l-5 5 5 5M17 7l5 5-5 5')
 const retreat=orderIcon('M8 4 2 10l6 6M2 10h13a6 6 0 0 1 0 12h-3')
 const shield=orderIcon('M12 2 21 5v6q0 7-9 11Q3 18 3 11V5Z M12 6v11')
 const stop=orderIcon('M5 5h14v14H5Z')
 const more=orderIcon('M4 12h1m6.5 0h1m6.5 0h1')
 const kind=tr(troopNames[us[0].kind])
 const mixed=counts.filter(Boolean).length>1
 const selected=mixed&&activeKind===-1?L('Group','الفرقة'):kind
 labels.center+=' · '+selected
 const modeLabel=deployLine?L('Front','الجبهة'):patrol?tr('Patrol'):queuing?tr('Shift'):L('More','المزيد')
 let content='<div class="ordersRow">'+
  button(icon(13,28)+'<b>'+us.length+'</b>','center',activeKind!==-1)+
  button(icon(9,28)+L('Advance','تقدّم'),'advance',advance)+
  button(shield+'Hold','hold',us.every(u=>u.cmd==='hold'))+
  button(stop+'Stop','stop')+
  button(more+modeLabel,'extras',deployLine||patrol||queuing)+
  button(clear,'clear')+'</div>'+
  '<div id="extraOrders" hidden><div class="ordersRow secondary">'+
  button(formations[formation],'form')+button('Patrol','patrol',patrol)+
  button('Shift','shift',queuing)+button(face,'face',deployLine)+button(retreat,'retreat')+'</div>'
 let filter=(i,name,count)=>'<button data-a="filter:'+i+'" aria-pressed="'+(activeKind===i)+'">'+name+' <b>'+count+'</b></button>'
 if(mixed)content+='<div class="roster">'+filter(-1,L('All','الكل'),members.length)+'<div class="ranks">'+
  counts.map((n,i)=>n?filter(i,tr(troopNames[i]),n):'').join('')+'</div></div>'
 let hint=deployLine?L('Drag to set facing','اسحب لتحديد الاتجاه'):patrol?'Choose patrol end':advance?'Choose attack path':queuing?'Queue orders':''
 if(!mixed)content+='<small>'+kind+' · '+(hint||'Tap ground to march')+'</small>'
 content+='</div>'
 if(el.dataset.state!==content){
  let offset=el.querySelector('.ranks')?.scrollLeft||0
  const focused=el.contains(document.activeElement)&&document.activeElement.dataset.a
  el.innerHTML=content;el.dataset.state=content;localize(el)
  toggleOrders(extraOrders)
  if(mixed&&extraOrders)el.querySelector('.ranks').scrollLeft=offset
  if(focused)el.querySelector('[data-a="'+focused+'"]')?.focus({preventScroll:true})
 }
}
function centerOn(p){if(p){cam.x=p.x;cam.y=p.y;constrain();chart($('mini'),true)}}
function focusGroup(){
 let us=chosen()
 if(us.length)centerOn({x:us.reduce((s,u)=>s+u.x,0)/us.length,y:us.reduce((s,u)=>s+u.y,0)/us.length})
}
function controls(a){
 switch(a){
  case 'select':if(mode)cancel();boxTool=!boxTool;notice(boxTool?'Drag around your soldiers':'Drag to pan');break
  case 'extras':toggleOrders(!extraOrders);return true
  case 'center':focusGroup();break
  case 'form':formation=(formation+1)%formations.length;notice(formations[formation]+' on next march');break
  case 'advance':advance=!advance;patrol=deployLine=false;linePreview=null;if(advance)notice('Choose attack path');else hideNotice();break
  case 'patrol':patrol=!patrol;advance=deployLine=false;linePreview=null;if(patrol)notice('Choose patrol end');else hideNotice();break
  case 'shift':queuing=additive=!queuing;if(queuing)notice('Queue orders');break
  case 'face':
   deployLine=!deployLine;advance=patrol=false;linePreview=null
   if(deployLine)notice(L('Drag the front rank across open ground','اسحب الصف الأمامي فوق أرض خالية'))
   else hideNotice()
   break
  case 'retreat':deployLine=advance=patrol=false;linePreview=null;g.order(chosen(),{x:g.keep.x+145,y:g.keep.y},'move',1);break
  case 'clear':selectUnits([]);break
  case 'stop':case 'hold':
   for(let u of chosen())g.issue(u,{x:u.x,y:u.y,cmd:a==='stop'?'guard':'hold'})
   deployLine=advance=patrol=false;linePreview=null;notice(a==='stop'?'Guarding position':'Holding ground · No pursuit');break
  case 'rally':closePanel();selectUnits([]);mode='rally';command();break
  default:return false
 }
 updateSquad();return true
}
function hitObject(p,redOnly=false){
 let best=Infinity,object=null
 for(let u of g.u){
  if(!visible(u)||redOnly&&!u.red)continue
  let d=dist(p,{x:u.x,y:u.y-16})/Math.max(25,14/Z)
  if(d<=1.18&&d<best){best=d;object=u}
 }
 if(object)return object
 for(let b of g.b){
  if(!visible(b)||redOnly&&!b.red)continue
  let w=sizes[b.k]
  let d=b.k===16?dist({x:p.x,y:p.y+17},position({x:p.x,y:p.y+17},b))/22:dist(p,{x:b.x,y:b.y-w*.25})/(w*.52)
  if(d<=1.1&&d<best){best=d;object=b}
 }
 return object
}
function orderAt(p,append=false){
 let fort=hitObject(p)
 if(fort&&!fort.red&&fort.active&&postSlots(fort)&&chosen().some(postArcher)){
  garrisonAt(fort);return
 }
 let target=hitObject(p,true)
 if(!target&&(overWater(p.x,p.y)||wild(p.x,p.y))){
  let q=at(free(nav(g,false),p))
  if(dist(q,p)>95){notice('Choose open ground or a bridge');return}
  p=q
 }
 if(patrol){
  const line=slots(chosen(),p,formation)
  if(g.blocksOrder(p,'advance',target?.id)||line.some(slot=>g.blocksOrder(slot,'advance'))){
   patrol=false;updateSquad();announce();return
  }
  for(let {u,x,y} of line){
   g.issue(u,{x,y,cmd:'advance'})
   u.patrol=[{x:u.x,y:u.y},{x,y}]
  }
  patrol=false;notice('Patrol route set');g.effect('flag',p,1.6);updateSquad();return
 }
 let cmd=target?'attack':advance?'advance':'move'
 g.order(chosen(),target||p,cmd,formation,append||queuing,target?.id)
 advance=false;updateSquad();announce();cue()
}
function fieldTap(e){
 let p=point(e.clientX,e.clientY),right=e.button===2
 if(right&&mode){cancel();return}
 if(mode==='rally'){
  // Include all possible spawn offsets around this rally point.
  if([-45,-15,15,45].some(dx=>[-52,-26,0,26,52].some(dy=>g.blocksOrder({x:p.x+dx,y:p.y+dy},'move')))){
   announce();return
  }
  g.rally={...p};notice('New troops will rally here');cancel();return
 }
 if(mode)return tap(p)
 if(right){if(picked.size)orderAt(p,e.shiftKey);return}
 let obj=hitObject(p)
 if(obj&&!obj.red&&obj.kind!=null){
  let now=performance.now(),twice=previousTap&&now-previousTap.t<340&&obj.id===previousTap.id
  let company=twice||e.ctrlKey?g.soldiers.filter(u=>u.kind===obj.kind&&inView(u,0)):[obj]
  selectUnits(company,e.shiftKey||additive);previousTap={t:now,id:obj.id};cue();return
 }
 if(picked.size&&(e.pointerType!=='mouse'||obj?.red||advance||queuing||patrol)){
  orderAt(p,e.shiftKey);return
 }
 if(picked.size)selectUnits([])
 if(obj?.k!=null){selection=obj;show('building');return}
 if(obj?.red){notice(rivalLabel(obj.red)+' · '+troopNames[obj.kind]+' · '+Math.ceil(obj.hp)+' health');return}
 let post=g.estates.findIndex(q=>dist(q,p)<108)
 if(post>=0)show('estates')
}
function updateTeams(){
 let container=$('teams')
 const soldiers=g.soldiers
 const groups=[1,2,3].map(n=>soldiers.filter(u=>g.groups[n]?.includes(u.id)))
 const hide=!picked.size&&!groups.some(team=>team.length)
 if(container.hidden!==hide)container.hidden=hide
 let content=groups.map((team,i)=>{
  const label=L('Squad ','الفرقة ')+(i+1)+' · '+(team.length?
   counted(team.length,'soldier')+L(' · Tap to recall, hold to replace',' · المس للاستدعاء واضغط مطوّلًا للاستبدال'):
   L('Save selected soldiers','حفظ الجنود المحدّدين'))
  return '<button class="plate" data-team="'+(i+1)+'" aria-label="'+label+'">'+(i+1)+' <span>'+(team.length||'+')+'</span></button>'
 }).join('')
 if(container.dataset.state!==content){container.innerHTML=content;container.dataset.state=content;localize(container)}
}
function saveSquad(n){
 const units=chosen()
 if(!units.length){notice(L('Select soldiers first','حدّد جنودًا أولًا'));return}
 g.groups[n]=units.map(u=>u.id)
 const saved=save()
 updateTeams()
 notice(L('Squad ','الفرقة ')+n+' · '+counted(units.length,'soldier')+' · '+
  (saved?L('Saved','تم الحفظ'):L('Not saved yet','لم تُحفظ بعد')))
}
function recallSquad(n){
 const members=g.soldiers.filter(u=>g.groups[n]?.includes(u.id))
 if(!members.length){saveSquad(n);return}
 selectUnits(members);focusGroup()
 notice(L('Squad ','الفرقة ')+n+' · '+counted(members.length,'soldier'))
}
function bindInput(){
 const teams=$('teams')
 let press
 function clearPress(){
  if(!press)return
  clearTimeout(press.timer)
  press.button.classList.remove('holding')
  press=null
 }
 function validPress(e){
  if(!press||press.id!==e.pointerId)return false
  if(!dialog&&press.realm===g&&press.button.contains(document.elementFromPoint(e.clientX,e.clientY)))return true
  clearPress();return false
 }
 teams.onpointerdown=e=>{
  clearPress()
  const button=e.target.closest('button')
  if(!button||e.button!==0||!e.isPrimary)return
  teams.setPointerCapture(e.pointerId)
  press={button,realm:g,id:e.pointerId}
  if(picked.size){
   button.classList.add('holding')
   press.timer=setTimeout(()=>{
    clearPress()
    if(!dialog&&!document.hidden&&button.isConnected)saveSquad(button.dataset.team)
   },430)
  }
 }
 teams.onpointermove=validPress
 teams.onpointercancel=teams.onlostpointercapture=clearPress
 teams.oncontextmenu=e=>e.preventDefault()
 teams.onpointerup=e=>{
  if(!validPress(e))return
  const n=press.button.dataset.team
  clearPress();recallSquad(n)
 }
 // Native keyboard and assistive clicks do not send a touch sequence.
 teams.onclick=e=>{
  const n=e.target.closest('button')?.dataset.team
  if(n&&e.detail===0)recallSquad(n)
 }
 window.addEventListener('blur',clearPress)
 document.addEventListener('visibilitychange',clearPress)

 canvas.addEventListener('touchend',e=>{if(e.cancelable)e.preventDefault()},{passive:false})
 canvas.oncontextmenu=e=>e.preventDefault()
 canvas.onpointerdown=e=>{
  if(!ready||dialog)return
  if(extraOrders)toggleOrders(false)
  engage();canvas.setPointerCapture(e.pointerId)
  let x=e.clientX,y=e.clientY
  touches.set(e.pointerId,{x,y,sx:x,sy:y})
  clearTimeout(holdTimer)
  if(touches.size>1){drag='pinch';box=null;linePreview=null;return}
  drag=''
  if(!mode&&!deployLine&&e.pointerType!=='mouse')holdTimer=setTimeout(()=>{
   if(!drag&&touches.size===1){drag='box';box={x,y,X:x,Y:y};notice('Drag to select')}
  },320)
 }
 canvas.onpointermove=e=>{
  if(!ready||dialog)return
  let v=touches.get(e.pointerId),x=e.clientX,y=e.clientY
  if(!v){ghost=point(x,y);return}
  if(touches.size>1){
   let other=[...touches.values()].find(a=>a!==v)
   zoom((x+other.x)/2,(y+other.y)/2,dist({x,y},other)/Math.max(1,dist(v,other)))
   cam.x-=(x-v.x)/2/Z;cam.y-=(y-v.y)/2/Z;constrain()
  }else{
   if(!drag&&Math.hypot(x-v.sx,y-v.sy)>6){
    clearTimeout(holdTimer)
    drag=picked.size&&!mode&&(deployLine||e.pointerType==='mouse'&&e.buttons===2)?'deploy':!mode&&(boxTool||e.pointerType==='mouse'&&e.buttons===1&&!keys.has('Space'))?'box':'pan'
   }
   if(drag==='deploy')linePreview=dragOrder(v,x,y)
   if(drag==='box')box={x:v.sx,y:v.sy,X:x,Y:y}
   if(drag==='pan'){cam.x-=(x-v.x)/Z;cam.y-=(y-v.y)/Z;constrain()}
  }
  v.x=x;v.y=y;ghost=null
 }
 canvas.onpointerup=e=>{
  clearTimeout(holdTimer)
  if(!touches.delete(e.pointerId))return
  if(drag==='deploy'&&linePreview){
   g.order(chosen(),linePreview,advance?'advance':'move',0,queuing||e.shiftKey)
   linePreview=null;deployLine=false;advance=false;updateSquad();save()
  }else if(drag==='box'){
   selectUnits(g.soldiers.filter(withinBox),e.shiftKey||additive)
   box=null;notice(picked.size?L('Selected','التحديد')+' · '+counted(picked.size,'soldier'):'No soldiers in selection')
  }else if(!drag&&!dialog){fieldTap(e);save()}
  ghost=null
 }
 canvas.onpointercancel=e=>{touches.delete(e.pointerId);clearTimeout(holdTimer);box=null;linePreview=null;drag='pinch'}
 canvas.onwheel=e=>{e.preventDefault();zoom(e.clientX,e.clientY,Math.exp(-e.deltaY*.001))}
 let mini=$('mini')
 function mapPoint(e){
  let r=mini.getBoundingClientRect()
  return {x:(e.clientX-r.left)*MW/r.width,y:(e.clientY-r.top)*MH/r.height}
 }
 mini.onpointerdown=e=>{mini.setPointerCapture(e.pointerId);if(e.button===2&&picked.size)orderAt(mapPoint(e),e.shiftKey);else centerOn(mapPoint(e))}
 mini.onpointermove=e=>{if(e.buttons===1)centerOn(mapPoint(e))}
 mini.onclick=e=>e.stopPropagation();mini.oncontextmenu=e=>e.preventDefault()
 window.back=()=>{
  if(dialog)goBack()
  else if(mode)cancel()
  else if(extraOrders){toggleOrders(false);$('squad').querySelector('[data-a=extras]').focus({preventScroll:true})}
  else if(picked.size||boxTool)selectUnits([])
  else {save();show('menu')}
 }
 window.addEventListener('blur',()=>keys.clear())
 window.onkeyup=e=>keys.delete(e.code)
 window.onkeydown=e=>{
  if(e.key==='Escape'){e.preventDefault();window.back();return}
  if(dialog)return
  if(e.code==='Space'&&e.target.closest?.('button'))return
  keys.add(e.code)
  if(e.repeat)return
  if(picked.size&&!e.ctrlKey&&!e.metaKey&&['BracketLeft','BracketRight'].includes(e.code)){
   let kinds=[-1,...new Set(company().map(u=>u.kind).sort((a,b)=>a-b))]
   if(kinds.length<=2)return
   let i=kinds.indexOf(activeKind)+(e.code==='BracketRight'?1:-1)
   toggleOrders(true)
   filterCompany(kinds[(i+kinds.length)%kinds.length])
   $('squad').querySelector('.ranks [aria-pressed=true]')?.scrollIntoView({inline:'nearest',block:'nearest'})
   return
  }
  let n=e.key
  if(/^[1-9]$/.test(n)){
   e.preventDefault()
   if(e.ctrlKey||e.metaKey){
    saveSquad(n)
   }else if(g.groups[n]){
    selectUnits(g.soldiers.filter(u=>g.groups[n].includes(u.id)),e.shiftKey)
    if(performance.now()-lastGroup[n]<400)focusGroup()
    lastGroup[n]=performance.now()
   }
  }
  if(e.ctrlKey&&e.code==='KeyA'){e.preventDefault();keys.delete('KeyA');selectUnits(g.soldiers)}
  else if(e.code==='Home')resetView()
  else if(e.code==='Space'){e.preventDefault();focusGroup()}
  else if(e.code==='KeyL'&&g.config&&!e.ctrlKey&&!e.metaKey)show('supplies')
  else if(e.code==='KeyP')show('menu')
  else if(e.code==='KeyB')action('build')
  else if(e.code==='KeyR')show('army')
  else if(e.code==='KeyT'&&picked.size)controls('patrol')
  else if(e.code==='KeyH')controls('hold')
  else if(e.code==='KeyQ')controls('advance')
  else if(e.code==='KeyX')controls('stop')
  else if(e.code==='KeyF')controls('form')
 }
}
function keyboardPan(dt){
 let on=(a,b)=>Number(keys.has(a)||keys.has(b))
 let x=on('ArrowRight','KeyD')-on('ArrowLeft','KeyA')
 let y=on('ArrowDown','KeyS')-on('ArrowUp','KeyW')
 if(x||y){cam.x+=x*dt*W*.82/Z;cam.y+=y*dt*W*.82/Z;constrain()}
}
