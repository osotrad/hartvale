'use strict'
const rules=['Plant an orchard','Open a quarry','Raise a barracks','Field seven troops','Build a watchtower','Upgrade your hall','Capture an estate','Build a smithy','Train a catapult']
let g=restore(),speed=1,dialog='',tab=0,pick=0,last=0,acc=0,toastTimer,ready=false
function icon(i,w=36,bank='icons'){
 return '<i class="sprite" style="width:'+w+'rem;height:'+w+'rem;background-image:url(assets/'+bank+'.webp);background-position:'+((i%4)*100/3)+'% '+(Math.floor(i/4)*100/3)+'%"></i>'
}
function btn(label,act,cls='',accessible=''){
 const attr=accessible?' aria-label="'+accessible+'"':''
 return '<button class="action '+cls+'" data-a="'+act+'"'+attr+'>'+label+'</button>'
}
function price(c){return '<span class="price">'+c.map((v,i)=>v?icon(i,23)+'<span class="'+(g.stock[i]<v?'bad':'')+'">'+v+'</span>':'').join('')+'</span>'}
function row(...items){return '<div class="row">'+items.join('')+'</div>'}
function actions(...items){return '<div class="actions">'+items.join('')+'</div>'}
function rivalLabel(id=g.foe?.red){
 if(!g.config||!id)return tr('Redspire')
 return label(lords[id===true?g.lord:g.side(id).lord])
}
function lineRow(...items){
 return '<div class="line">'+items.map(item=>String(item).startsWith('<')?item:'<span>'+item+'</span>').join('')+'</div>'
}
function para(txt){return '<p>'+txt+'</p>'}
function buildingDetail(k){
 if(g.config?.mission===11){
  if(k===14)return L('Winter yield per level · 3 food per harvest','إنتاج الشتاء لكل مستوى · 3 طعام في الحصاد')
  if(k===6)return L('Winter yield per level · 4 flour makes 9 food','إنتاج الشتاء لكل مستوى · 4 دقيق تعطي 9 طعام')
 }
 if(!g.config){
  if(k===32)return L('No tax theft in Classic.','لا تُسرق الضرائب في النمط الكلاسيكي.')
  if(k===37||k===45)return L('No carts in Classic. Goods arrive directly.','لا عربات في النمط الكلاسيكي. تصل البضائع مباشرةً.')
  if(k===46)return L('Fires arrows. No tax theft in Classic.','يطلق السهام. لا تُسرق الضرائب في النمط الكلاسيكي.')
 }
 return k>=17?L(trades[k-17][2],trades[k-17][3]):descriptions[k]
}
function upgradeDetail(k){
 if([33,34,36].includes(k))
  return L('Each staffed level adds the speed of one barracks level for these units. A working barracks is required.','كل مستوى عامل يضيف لهذه الوحدات سرعة مستوى واحد من الثكنة. يلزم وجود ثكنة عاملة.')
 if([28,45,47].includes(k)||(!g.config&&(k===32||k===37)))
  return L('This upgrade adds 120 building health only.','تضيف الترقية 120 نقطة لمتانة المبنى فقط.')
 return 'Upgrades raise durability and increase output, capacity or firepower.'
}
function card(i,name,desc,action,c,bank='village'){
 if(i>=17&&bank==='village'){[i,bank]=spriteFor(i)}
 if(bank==='army'){if(i>=19){bank='citadel';i-=19}else i-=3}
 name=tr(name);desc=tr(desc)
 return '<button class="card" data-a="'+action+'">'+icon(i===16&&bank==='village'?2:i,76,i===16&&bank==='village'?'icons':bank)+'<h3>'+name+'</h3>'+(c?price(c):'')+'<small>'+desc+'</small></button>'
}
function grid(items){return '<div class="grid">'+items.join('')+'</div>'}
function reportText(text,lord){
 const name=lords[lord]?label(lords[lord]):rivalLabel()
 // Older reports store literal Redspire messages. Keep their text untouched in saves.
 const march=text.match(/^Redspire marches · (\d+) troops via (.+)$/)
 if(march)return L('Raid by ','غارة بقيادة ')+name+' · '+counted(+march[1],'soldier')+L(' via ',' عبر ')+tr(march[2])
 const taken=text.match(/^(.+) taken by Redspire$/)
 if(taken)return tr(taken[1])+L(' · Captured by ',' · استولى عليها ')+name
 return tr(text.replace(/(\d+) troops\b/g,(_,n)=>counted(+n,'soldier'))).replace(/Redspire|ريدسباير/g,name)
}
function hideNotice(){
 $('toast').textContent=''
 $('toast').style.opacity=0
 $('overlay').classList.remove('withNotice')
}
function notice(msg,lord){
 const toast=$('toast'),overlay=$('overlay')
 toast.textContent=reportText(msg,lord)
 localize(toast)
 toast.style.opacity=1
 if(dialog){
  overlay.classList.add('withNotice')
  overlay.style.setProperty('--notice-space',toast.offsetHeight+8+'px')
 }
 clearTimeout(toastTimer)
 toastTimer=setTimeout(hideNotice,2350)
}
function announce(){
 if(!g.msg)return
 const event=g.report?.[0]
 notice(g.msg,event?.text===g.msg?event.lord:undefined)
 g.msg=''
}
function clock(sec){sec=Math.max(0,Math.ceil(sec));return Math.floor(sec/60)+':'+('0'+sec%60).slice(-2)}
function layout(){
 document.documentElement.style.fontSize=Math.min(1.34,innerWidth/(innerWidth<innerHeight?620:innerWidth/innerHeight<=1.3?950:1210),innerHeight/510)+'px'
 resize()
}
// A card estimates one recruit at current staffing, excluding the queue ahead.
function trainingTime(kind,left){
 const rate=g.trainingRate(kind)
 if(!rate)return left==null?L('Base ','الأساس ')+types[kind][8]+L('s',' ث'):L('Waiting','انتظار')
 const seconds=Math.max(.1,Math.round(10*(left??types[kind][8])/rate)/10)
 return seconds+L('s',' ث')
}
// Count visible field seconds independently of simulation speed or saved time.
const badgeSeconds=5
const badgeTime={task:badgeSeconds,raid:badgeSeconds}
function setBadge(id,open){
 badgeTime[id]=open?badgeSeconds:0
 const el=$(id)
 el.classList.toggle('folded',!open)
 el.setAttribute('aria-expanded',String(open))
}
function tickBadges(dt){
 for(const id of ['task','raid']){
  if(badgeTime[id]<=0)continue
  badgeTime[id]-=dt
  if(badgeTime[id]<=0)setBadge(id,false)
 }
}
// Avoid tearing down translated controls on each 350 ms HUD poll.
// Compare the displayed value including any RTL isolation characters.
function hudText(el,value){
 const out=arabic?isolateNumbers(tr(value)):value
 if(el.textContent!==out)el.textContent=out
}
function hudAttr(el,key,value){
 const out=arabic?isolateNumbers(tr(value)):value
 if(el.getAttribute(key)!==out)el.setAttribute(key,out)
}
function badge(id,art,size,title,subtitle){
 const el=$(id),tag=id==='task'?'small':'span'
 if(el.firstElementChild?.style.width!==size+'rem'){
  el.innerHTML=icon(art,size)+'<div><strong></strong><'+tag+'></'+tag+'></div>'
 }
 const [heading,detail]=el.lastElementChild.children
 hudText(heading,title);hudText(detail,subtitle)
 hudAttr(el,'aria-label',heading.textContent+' · '+detail.textContent)
 hudAttr(el,'aria-expanded',String(badgeTime[id]>0))
}
function hud(){
 const s=g.stock,bar=$('stock')
 if(!bar.childElementCount)bar.innerHTML=goods.map(i=>'<span>'+icon(i,33)+'<b></b></span>').join('')
 goods.forEach((i,j)=>{
  const item=bar.children[j],value=i===6?s[i]+'/'+g.capacity:s[i]>999?Math.floor(s[i]/100)/10+'k':String(s[i])
  hudAttr(item,'title',resources[i])
  hudText(item.lastElementChild,value)
 })
 hudAttr(bar,'aria-label',tr('Royal stores')+' · '+goods.map(i=>tr(resources[i])+' '+s[i]).join(L(', ','، ')))
 hudAttr($('speed'),'aria-label',L('Game speed','سرعة اللعب')+' · '+speed+'×')
 hudText($('happy'),g.loyalty+'%')
 if($('bar').style.width!==g.loyalty+'%')$('bar').style.width=g.loyalty+'%'
 hudText($('day'),'Day '+(1+Math.floor(g.t/60)));hudText($('speed'),speed+'×')
 const raid=g.raid,foe=g.foe
 let title=g.mode===3?'Free build':raid?'On the march':'Redspire'
 let detail=g.mode===3?'Peace':raid?counted(g.raiders.length,'soldier'):counted(g.b.filter(b=>b.red&&!b.left).length,'site')
 if(g.config){
  badge('task',11,42,titleOf(g),g.goal?goalText(g.goal):label(regions[regionId]))
  if(g.config.fog&&foe){
   detail=L('Spotted · ','المرصودون · ')+g.u.filter(u=>u.red&&visible(u)).length
   title=rivalLabel()
  }
  if(!foe&&g.goal){
   title=L('Settlement','المستوطنة')
   detail=L('Objectives ›','الأهداف ‹')
  }
  if(foe&&!raid)title=rivalLabel()
 }else badge('task',11,48,g.tasks<rules.length?'Royal Decree':'Final decree',
  (rules[g.tasks]||['Defend the keep','Raze Redspire','Hold the valley','Grow your realm'][g.mode])+'  ›')
 if(g.truce>g.t)detail=L('Truce · ','هدنة · ')+clock(g.truce-g.t)
 badge('raid',9,38,title,detail)
 $('raid').classList.toggle('treaty',g.truce>g.t)
 $('raid').classList.toggle('warning',g.spottedRaid&&!(g.truce>g.t))
 if($('training').hidden!==!g.queue.length)$('training').hidden=!g.queue.length
 if(g.queue.length){
  const q=g.queue[0]
  hudText($('training'),troopNames[q.kind]+' · '+trainingTime(q.kind,q.left)+' · '+L('Queue','الانتظار')+' '+g.queue.length)
 }
 chart($('mini'),true);updateSquad()
}
let mapOrder=''
function mapLegend(){
 if(!g.allies)return ''
 const markers=[]
 for(const id of g.factions()){
  if(!id)continue
  const seat=g.seat(id)
  if(!seat||!visible(seat)&&!seat.discovered)continue
  markers.push('<span style="--side:'+factionColor(id)+'">'+rivalLabel(id)+'</span>')
 }
 return markers.length?'<div class="mapLegend">'+markers.join('')+'</div>':''
}
function chart(el,mini){
 if(!atlas)return
 let ctx=el.getContext('2d'),w=el.width,h=el.height
 ctx.setTransform(w/MW,0,0,h/MH,0,0)
 ctx.drawImage(atlas,0,0,MW,MH)
 ctx.fillStyle='#0d192a59';ctx.fillRect(0,0,MW,MH)
 for(let [i,e] of g.estates.entries()){
  ctx.fillStyle=e.owner===1?'#72bcff':e.owner<0?factionColor(g.estateClaimant(e)||true):'#ffdc77'
  ctx.beginPath();ctx.arc(e.x,e.y,mini?65:43,0,Math.PI*2);ctx.fill()
  if(!mini){
   ctx.fillStyle='#112031df';ctx.fillRect(e.x-MW*.093,e.y-MW*.044,MW*.186,MW*.029)
   ctx.font="bold "+Math.round(MW*.021)+"px "+L('Georgia','naskh');ctx.textAlign='center';ctx.fillStyle='#ffecbf'
   ctx.fillText(tr(estateNames[i]),e.x,e.y-MW*.023)
  }
 }
 if(picked.size){
  let lead=chosen().find(u=>u.cmd==='move'||u.cmd==='advance'||u.cmd==='attack')
  if(lead){
   ctx.save()
   ctx.beginPath();ctx.moveTo(lead.x,lead.y)
   for(let p of [...lead.path,...(lead.via||[]),lead.home,...lead.jobs.flatMap(j=>[...(j.via||[]),j])])ctx.lineTo(p.x,p.y)
   ctx.strokeStyle='#192112cf';ctx.lineWidth=mini?33:24;ctx.stroke()
   ctx.setLineDash([46,29]);ctx.strokeStyle='#fff0a9';ctx.lineWidth=mini?20:15;ctx.stroke()
   let last=lead.jobs[lead.jobs.length-1]||lead.home
   ctx.setLineDash([]);ctx.beginPath();ctx.arc(last.x,last.y,57,0,Math.PI*2);ctx.stroke();ctx.restore()
  }
 }
 for(let o of [...g.b,...g.u]){
  if(!visible(o)&&!(o.discovered&&o.k!=null))continue
  let unit=o.kind!=null,r=(unit?26:isSeat(o)?83:36)*(mini?1.25:1)
  ctx.fillStyle=o.red?factionColor(o.red):picked.has(o.id)?'#adff7a':isSeat(o)?'#fff1b4':unit?'#60d8ff':'#266fdd'
  if(!visible(o))ctx.fillStyle='#b8a794'
  ctx.strokeStyle='#160f0b';ctx.lineWidth=mini?10:6
  if(o.k===16){ctx.strokeStyle=ctx.fillStyle;ctx.beginPath();ctx.moveTo(o.a.x,o.a.y);ctx.lineTo(o.b.x,o.b.y);ctx.stroke();continue}
  ctx.fillRect(o.x-r,o.y-r,2*r,2*r);ctx.strokeRect(o.x-r,o.y-r,2*r,2*r)
 }
 if(g.wagon){
  ctx.save();ctx.beginPath();ctx.moveTo(g.wagon.x,g.wagon.y)
  for(const p of g.wagon.route||[])ctx.lineTo(p.x,p.y)
  ctx.strokeStyle='#ffde73';ctx.lineWidth=mini?19:9;ctx.stroke()
  ctx.fillStyle='#fff4ab';ctx.strokeStyle='#55350f';ctx.lineWidth=mini?12:6
  ctx.beginPath();ctx.arc(g.wagon.x,g.wagon.y,mini?65:32,0,Math.PI*2);ctx.fill();ctx.stroke();ctx.restore()
 }
 ctx.strokeStyle='#fff5c6';ctx.lineWidth=mini?18:7;ctx.strokeRect(cam.x-W/(2*Z),cam.y-H/(2*Z),W/Z,H/Z)
}
// Only field panels run the simulation. Help inherits the screen it came from.
const fieldViews=new Set(['build','army','orders','trade','council','store','supplies','quests','raid','estates','world','building','remove'])
function fieldRunning(){
 return !dialog||fieldViews.has(dialog)||dialog==='help'&&trail.some(item=>fieldViews.has(item.d))
}
const trail=[]
const sections=new Set(['title','menu','story','brief','perks','honours','cycle','ending','epilogue','new','classic','confirm','setup','maps','war','help','saves','write','cancelwrite','deleteSlot','volume','graphics','newwar'])
function goBack(){
 if(dialog==='boon'||dialog==='end')return
 if(trail.length)show(trail.at(-1).d)
 else if(dialog!=='title'||g.started&&!g.end)closePanel()
}
function navigate(d){
 const current={d:dialog,scroll:$('panel').scrollTop,focus:document.activeElement?.dataset.a}
 if(d===dialog)return current
 if(d!=='deleteSlot')deletion=null
 if(d==='title'||d==='menu'||d==='end'||d==='boon'){trail.length=0;return}
 let index=trail.findIndex(item=>item.d===d)
 if(index>=0)return trail.splice(index)[0]
 if(dialog&&(sections.has(d)||dialog==='help'))trail.push(current)
}
function menuTile(iconId,name,caption,action,primary=false){
 return btn(icon(iconId,45)+'<span><strong>'+name+'</strong><small>'+caption+'</small></span><b aria-hidden="true">'+L('›','‹')+'</b>',action,'tile'+(primary?' primary':''))
}
function titleMenu(){
 const continuing=g.started&&!g.end
 return '<div class="subtitle">Wars of the Broken Crown</div><div class="ribbon">◆</div><nav>'+
  menuTile(13,continuing?'Resume':'Play now',continuing?titleOf(g)+' · '+clock(g.t):L('Classic · Border War','النمط التقليدي · حرب الحدود'),g.end?'start:0':'close',true)+
  menuTile(11,'Story campaign',L('Five chapters','خمسة فصول')+' · '+totalStars()+' / 72 ★','story')+
  menuTile(9,'More modes',L('Skirmish, survival and more','مناوشة وبقاء والمزيد'),'new')+'</nav>'+
  '<div class="homeLinks">'+btn(L('Saved games','الألعاب المحفوظة'),'saves')+btn('How to play','help')+btn(L('Settings','الإعدادات'),'volume')+languageButton()+'</div>'
}
function pauseMenu(){
 const saved=Number(readPref(profileKey()+'savedAt',0))
 const when=saved?new Date(saved).toLocaleTimeString(L('en-GB','ar-EG-u-nu-latn'),{hour:'2-digit',minute:'2-digit'}):''
 return '<div class="pauseView"><section>'+panorama(g.config?.mission||1,titleOf(g))+
  para(g.goal?goalText(g.goal):modes[g.mode][1])+
  btn('Resume','close','primary')+para(unsaved()?L('Unsaved changes','تغييرات غير محفوظة'):when?L('Saved at ','حُفظت الساعة ')+when:L('Local game','لعبة محلية'))+
  '</section><div class="pauseGrid">'+btn(L('Saved games','الألعاب المحفوظة'),'saves')+btn('New game','new')+
  btn(L('Settings','الإعدادات'),'volume')+btn('How to play','help')+languageButton()+btn('Main menu','title')+'</div></div>'
}
function saveMenu(){
 const saved=Number(readPref(profileKey()+'savedAt',0))
 const when=saved?new Date(saved).toLocaleString(L('en-GB','ar-EG-u-nu-latn'),{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'}):''
 let html=actions(...[1,2,3].map(i=>chip(L('Profile ','ملف ')+i,'profile:'+i,i===profile)))+
  (unsaved()?para(L('Unsaved changes','تغييرات غير محفوظة')):when?para(L('Last save · ','آخر حفظ · ')+when):'')
 if(pendingSlot)html+=lineRow(L('Pending save in slot ','حفظ معلّق في الخانة ')+(pendingSlot.i+1),
  btn(L('Cancel save','إلغاء الحفظ'),'cancelwrite:'+pendingSlot.i))
 for(let auto of [false,true]){
  html+='<h2>'+ (auto?L('Automatic checkpoints','نقاط الاستعادة التلقائية'):L('Manual saves','الحفظ اليدوي'))+'</h2><div class="slots">'
  for(let i=auto?10:0;i<(auto?13:10);i++){
   const key=profileKey()+'slot'+i,entry=readData(key,null)
   const valid=validSnapshot(entry)
   const title=valid?titleOf(entry):readPref(key)?L('Damaged save','حفظ تالف'):L('Empty','فارغ')
   html+='<section><b>'+String(auto?i-9:i+1).padStart(2,'0')+'</b><div>'+title+
    (valid?'<small>'+clock(entry.t)+(entry.config?' · '+label(regions[entry.config.map]):'')+'</small>':'')+'</div>'+
    (valid?btn(L('Load','تحميل'),'loadslot:'+i,'primary'):'')+
    (!auto&&g.started?btn(L('Save','حفظ'),'writeslot:'+i):'')+
    (!auto&&pendingSlot?.i!==i&&readPref(key)!=null?btn(L('Delete','حذف'),'delete:'+i,'danger'):'')+'</section>'
  }
  html+='</div>'
 }
 return html+actions(btn('Back','back'),btn('Main menu','title'))
}
function closePanel(){
 fieldTiming.pause()
 deletion=null
 trail.length=0;$('hud').inert=false
 dialog='';$('overlay').hidden=true;selection=null
 if(g.end)show('end')
 else if(g.pending)show('boon')
}
function cancel(){mode='';ghost=start=rejectedSite=null;selection=null;$('command').hidden=true;document.body.classList.remove('target')}
function recruitment(orders){
 let pages=[['Core','الأساس'],['Infantry','المشاة'],['Mounted','الفرسان'],['Support','الدعم'],['Siege','الحصار']]
 let ids=[[0,1,2],[3,4,5,6,7,8],[9,10,11,13],[12,14,15,16],siegeKinds][recruitPage]
 return actions(...pages.map((p,i)=>chip(label(p),'page:'+i,i===recruitPage)))+
 (recruitPage===4?para(L('Send soldiers to claim or contest estates. Catapults, rams and trebuchets prefer buildings in range unless given a direct target.','أرسل جنودًا للاستيلاء على الإقطاعيات أو منع الخصم من احتلالها. تفضّل المناجيق وكباش الاقتحام ضرب المباني ضمن مداها ما لم تحدّد لها هدفًا مباشرًا.')):'')+
 grid(ids.map(i=>{
  let t=types[i]
  let desc=orders?L('Ready','الجاهزون')+' · '+g.soldiers.filter(u=>u.kind===i).length:L('HP ','صحة ')+t[0]+L(' · Reach ',' · مدى ')+t[1]+L(' · Hit ',' · ضرر ')+t[2]+' · '+trainingTime(i)
  return card(i>=3?i:[13,14,13][i],troopNames[i],desc,(orders?'group:':'train:')+i,orders?null:trainCost[i],i>=3?'army':i===2?'village':'icons')
 }))
}
function command(){
 document.body.classList.add('target');$('command').hidden=false
 $('command').innerHTML=(mode==='volley'?'Tap to fire a volley':mode==='rally'?'Set the barracks rally point':(pick===16?'Tap '+(start?'wall end':'wall start'):'Tap to build '+names[pick].toLowerCase())+price(costs[pick]))+btn('Cancel','cancel');localize($('command'))
}
const edicts=['Guild charters','Tempered blades','Crown levy']
const fixCost=b=>[0,0,Math.ceil((b.max-b.hp)/16)]
function supplyPanel(){
 if(!g.config){
  const trips=(g.haulers||[]).filter(c=>!c.red)
  return para(L('In Classic, goods are credited at harvest. Workers carry them by hand and return.','في النمط الكلاسيكي تُحتسب السلع عند الحصاد ويحملها العمّال بأيديهم ثم يعودون.'))+
   para(L('Workers on the road','عمّال في الطريق')+' · '+trips.length)+
   actions(btn(g.showSupply?L('Hide routes','إخفاء الطرق'):L('Show routes','إظهار الطرق'),'routes','primary'))+
   supplyLines(g).map(l=>lineRow(row(icon(l.b.k,42,'village'),tr(names[l.b.k])),
    l.stuck?L('Blocked','الطريق مغلق'):L('Open','الطريق سالك'),btn('Travel','route:'+l.b.id))).join('')+
   actions(btn('Stores','store'),btn('Return to field','close'))
 }
 const ledger=freightBook(g),carts=(g.carts||[]).filter(a=>!a.red),lines=supplyLines(g)
 const labels=[L('Cargo','الحمولة'),L('Delivered','وصلت'),L('Lost','فُقدت'),L('Seized','غنائم')]
 const totals='<table class="freight"><thead><tr>'+labels.map(t=>'<th>'+t+'</th>').join('')+'</tr></thead><tbody>'+
  [1,2,3].map(i=>'<tr><td>'+icon(i,30)+tr(resources[i])+'</td><td>'+ledger.delivered[i]+'</td><td class="'+(ledger.lost[i]?'bad':'')+'">'+ledger.lost[i]+'</td><td class="'+(ledger.taken[i]?'good':'')+'">'+ledger.taken[i]+'</td></tr>').join('')+'</tbody></table>'
 const blocked=carts.filter(a=>a.stuck).length
 const status=L('In transit','في الطريق')+' · '+(carts.length-blocked)+'　'+L('Blocked','عالقة')+' · '+blocked
 const routes=lines.map(l=>{
  const guards=g.soldiers.filter(u=>u.supplyPost===l.b.id).length
  const recent=ledger.events.some(e=>e.key==='lost'&&e.source===l.b.id&&g.t-e.at<60)
  const state=l.stuck?L('Blocked','الطريق مغلق'):recent?L('Ambushed','تعرّضت لكمين'):L('Open','الطريق سالك')
  return lineRow(row(icon(l.b.k,52,'village'),'<div><b>'+tr(names[l.b.k])+'</b><br><small class="'+(recent||l.stuck?'bad':'note')+'">'+state+'</small></div>'),
   L('Guards','الحرس')+' · '+guards,row(btn('Travel','route:'+l.b.id),l.stuck?'':btn(L('Patrol','دورية'),'escort:'+l.b.id,'primary')))
 }).join('')
 const incidents=ledger.events.map((e,i)=>lineRow('<bdi>'+clock(e.at)+'</bdi>',row(icon(e.cargo,32),e.amount+' '+tr(resources[e.cargo])),
  e.key==='lost'?'<b class="bad">'+labels[2]+'</b>':'<b class="good">'+labels[3]+'</b>',btn('Travel','incident:'+i))).join('')
 return lineRow('<span>'+status+'</span>',btn(g.showSupply?L('Hide routes','إخفاء الطرق'):L('Show routes','إظهار الطرق'),'routes','primary'))+
  totals+'<h2>'+L('Route patrols','دوريات الطرق')+'</h2>'+
  (routes||para(L('Staff a sawmill, quarry, orchard or bakery to open a route.','عيّن عمّالًا في منشرة أو محجر أو بستان أو مخبز لفتح طريق.')))+
  para(L('Patrol sends selected troops or up to two idle soldiers. Guards protect any friendly cart within 75 paces on a clear path. They hold when blocked and resume when the route opens. Stop ends the patrol.',
  'ترسل الدورية الجنود المحدّدين أو جنديين متفرّغين على الأكثر. يحمي الحارس أي عربة صديقة ضمن 75 خطوة إذا خلا المسار بينهما من العوائق. يثبت مكانه عند انقطاع الطريق ويستأنف الدورية عند فتحه. لإنهائها اختر «توقف».'))+
  (incidents?'<h2>'+L('Recent ambushes','الكمائن الأخيرة')+'</h2>'+incidents:'')+actions(btn('Stores','store'),btn('Return to field','close'))
}
function foodPanel(){
 if(g.stock[3]&&!g.orchardId)return ''
 const empty=!g.stock[3],idle=g.idleOrchard
 let text='',options=[]
 if(empty)text=para(L('No food in stores','نفد الطعام من المخازن'))
 if(g.orchardId){
  text+=para(L('One worker has priority at the orchard.','خُصّص عامل للبستان بالأولوية.'))
  options.push(btn(L('Restore normal staffing','إلغاء أولوية البستان'),'orchard:0'))
 }else if(idle){
  text+=para(L('The orchard has no worker. Giving it priority may pause another workplace.',
   'البستان بلا عامل. قد تؤدي أولوية البستان إلى توقّف العمل في مبنى آخر.'))
  options.push(btn(L('Reserve one orchard worker','تخصيص عامل للبستان'),'orchard:1','primary'))
 }
 if(empty){
  if(g.count(7))options.push(btn(L('Buy 10 food','شراء 10 وحدات طعام')+' · '+marketBuy[3]+L(' gold',' ذهب'),'foodBuy'))
  if(!idle)options.push(btn(L('Plant an orchard','زراعة بستان')+' · '+costs[14][1]+L(' timber',' خشب'),'pick:14'))
  if(g.count(14))options.push(btn(L('Supply lines','خطوط الإمداد'),'supplies'))
 }
 return text+actions(...options)
}
let marketQuantity=10
function marketPanel(){
 const s=g.stock
 const quantity=(n,title)=>btn(title,'quantity:'+n,marketQuantity===n?'active':'')
 const adjust=(n,label,name)=>btn(label,'quantity:'+n,'',name)
 const picker='<div class="lots" role="group" aria-label="'+L('Trade quantity','كمية الصفقة')+'">'+
  '<div class="lotSteps" dir="ltr">'+adjust('less','−',L('Subtract 10','إنقاص 10'))+
  '<strong>'+ (marketQuantity||L('Max','الأقصى'))+'</strong>'+adjust('more','+',L('Add 10','زيادة 10'))+'</div>'+
  '<div class="lotPresets">'+[10,50,100].map(n=>quantity(n,n)).join('')+quantity(0,L('Max','الأقصى'))+'</div></div>'
 function quote(i,buy){
  const rate=buy?marketBuy[i]:marketSell[i]
  const limit=Math.floor(buy?s[0]/rate:s[i]/10)*10
  const n=marketQuantity||limit
  const label=(buy?L('Buy','شراء'):L('Sell','بيع'))+' '+n+' · '+n/10*rate+L(' gold',' ذهب')
  return '<button class="action" data-a="'+(buy?'buy:':'sell:')+i+'" data-amount="'+n+'"'+
   (!n||n>limit?' disabled':'')+'>'+label+'</button>'
 }
 return '<div class="marketBalance">'+icon(0,30)+tr('Treasury')+' · '+s[0]+'</div>'+picker+
  [1,2,3,4,5].map(i=>'<div class="marketRow"><div>'+icon(i,35)+'<span>'+tr(resources[i])+' · '+s[i]+'</span></div>'+
    quote(i,true)+quote(i,false)+'</div>').join('')+
  para(L('Prices are per transaction. Max uses all available full lots of 10.','السعر المعروض للصفقة كاملة. يختار «الأقصى» كل العشرات المتاحة.'))
}
let panelMarkup=''
function show(d,refresh=false){
 if(!refresh&&!fieldViews.has(d))fieldTiming.pause()
 let s=g.stock,body='',title='',b=selection,close=true
 $('panel').classList.toggle('construction',d==='build')
 $('panel').classList.toggle('deployment',d==='setup'||d==='maps')
 const previous=navigate(d)
 let same=dialog===d,scroll=previous?.scroll||0
 if(extraOrders&&!dialog)toggleOrders(false)
 $('panel').dataset.view=d
 $('hud').inert=true
 if(!same)hideNotice()
 if(!same)mapOrder=''
 if(!same&&d==='trade')marketQuantity=10
 $('panel').classList.toggle('warMap',d==='world')
 dialog=d
 $('overlay').classList.toggle('titlepage',d==='title')
 const panel=gamePanel(d)
 if(panel){[title,body,close=true]=panel}
 else if(d==='title'){
  title='Hartvale';close=false
  body=titleMenu()
 }else if(d==='build'){
  title='Construction'
  body=actions(...['Village','Food','Military',L('Industry','الصناعة'),L('Town','البلدة'),L('Guilds','النقابات'),L('Royal','ملكي')].map((t,i)=>btn(t,'tab:'+i,tab===i?'active':'')))+
    grid([[1,2,3,7,11],[14,4,5,6],[8,9,10,15,16,29,30],[17,18,19,20,21,22,23,24],[25,26,27,28,31,32,45,46,47],[33,34,35,36,37,42,43,44],[38,39,40,41]][tab].map(i=>card(i,names[i],buildingDetail(i)+(labor[i]?' · '+counted(labor[i],'worker'):''),'pick:'+i,costs[i])))+
    para('Idle workers  '+g.idle+' / '+s[6]+' &nbsp; · &nbsp; Tap open land near your hall or a captured estate.')
 }else if(d==='army'){
  title='Muster troops'
  body=para(g.count(8)?'Army '+g.soldiers.length+' / '+g.limit+' &nbsp; · &nbsp; '+g.queue.length+' in training':'Build a barracks and assign two workers to train troops.')+
   recruitment(false)+
   (g.queue.length?para('Training &nbsp; '+g.queue.map(q=>troopNames[q.kind]).join(' · ')):'')+
   actions(g.queue.length?btn('Cancel last','refund'):btn('Build barracks','pick:8'),btn('Rally point','rally'),btn('Give orders','orders','primary'))+para(L('Times are per unit at current staffing, excluding the queue. Training resumes on the field.','المدة لكل وحدة بحسب العمال الحاليين، ولا تشمل انتظار الدور. يُستأنف التدريب في الميدان.'))
 }else if(d==='orders'){
  title='Battle orders'
  body=para('Select a company or drag a box around soldiers. Use the command bar for formations and stances.')+
    recruitment(true)+
    actions(btn('Select all · '+g.soldiers.length,'group:99','primary'),btn('Recall all','recall'),g.foe&&visible(g.foe)?btn(L('Assault ','اقتحام ')+rivalLabel(),'assault','danger'):'')+
    actions(btn(g.volley>g.t?'Volley · '+clock(g.volley-g.t):'Arrow volley · 15 honour','volley'),btn('Controls','help'))+
    para(L('Arrow volley deals up to 70 damage per enemy and cannot kill.',
     'يُلحق وابل السهام بكل عدو ما يصل إلى 70 نقطة ضرر دون قتله.'))+
    para('Attack move engages targets along the way. Hold blocks pursuit. A direct attack focuses on a single target.')
 }else if(d==='trade'){
  title='Market'
  body=g.count(7)?marketPanel():
   row(icon(7,123,'village'))+para('A staffed market lets you buy and sell supplies for gold.')+actions(btn('Place market','pick:7','primary'),price(costs[7]))
 }else if(d==='council'){
  title='Royal council'
  body=foodPanel()+row(icon(12,87),'<div><h2>'+g.loyalty+'% loyalty</h2>'+para(L('Idle','بلا عمل')+' · '+counted(g.idle,'resident')+' · '+s[7]+' honour')+'</div>')+
    ['Taxes','Rations'].map((t,j)=>lineRow('<h3>'+t+'</h3>',actions(...(j?['Half','Full','Extra']:['None','Fair','Heavy']).map((v,i)=>btn(v,(j?'ration:':'tax:')+i,i===g[j?'ration':'tax']?'active':''))))).join('')+
    para('Loyalty above 64 draws settlers. Below 45, people leave. Heavy taxes and scarce food lower loyalty.')+actions(btn(g.feast>g.t?'Feast · '+clock(g.feast-g.t):'Host feast','feast','primary'),price([15,0,0,35]),btn('Stores','store'))+para('A feast boosts loyalty for 60 seconds and earns 15 honour.')
 }else if(d==='supplies'){
  if(!refresh)hideNotice()
  title=L('Supply lines','خطوط الإمداد');body=supplyPanel()
 }else if(d==='store'){
  title='Royal stores'
  body=actions(btn(L('Supply lines','خطوط الإمداد'),'supplies','primary'))+grid(resources.map((r,i)=>row(icon(i,42),r+' <b>'+s[i]+'</b>'+(g.delta?'<span class="'+(g.delta[i]<0?'bad':'good')+'">'+(g.delta[i]>0?'+':'')+g.delta[i]+'</span>':''))))+para('Flour · '+g.flour+' &nbsp; / &nbsp; Idle workers · '+g.idle)+
   para('Green and red numbers show the change at the last harvest. Every six seconds, fields yield wheat, windmills grind flour and bakeries make bread. The hall supplies 2 timber. Smithies turn timber into steel.')+
   para('Tap buildings to upgrade, repair or suspend work. New villagers fill open jobs automatically.')+actions(btn('Council','council'),btn('Trade','trade'),btn('Build','build'))
  if(g.crafts){
   let v=g.crafts
   body+=lineRow(L('Wool · cloth','صوف · قماش'),[v.wool||0,v.cloth||0].join(' · '))+lineRow(L('Livestock · hops · ale · bows · armour','ماشية · جنجل · شراب · أقواس · دروع'),[v.animals,v.hops,v.ale,v.bows,v.armor].join(' · '))+
    para(L('Lost taxes','ضرائب مفقودة')+' · '+v.crime+'   '+L('Deliveries in transit','شحنات في الطريق')+' · '+(g.carts||[]).filter(x=>!x.red).length)
  }
 }else if(d==='quests'){
  title='Royal decrees'
  body=para(modes[g.mode][1])+rules.map((q,i)=>lineRow('<span class="'+(i<g.tasks?'good':'')+'">'+(i+1)+'. '+q+'</span>',i<g.tasks?'Complete':i===g.tasks?'<b class="good">Current</b>':'')).join('')+
   para('Each completed decree earns 20 gold, 12 timber, 8 stone and 5 honour at harvest.')+actions(btn('Construction','build','primary'),btn('How to play','help'))
 }else if(d==='raid'){
  title=g.foe?g.config?rivalLabel():'Redspire intelligence':'Peaceful valley'
  let h=g.foe?g.side(g.foe.red):g.enemy
  const muster=g.nextMuster
  body=para(g.config&&g.goal?goalText(g.goal):modes[g.mode][1])+(g.foe?
   row(icon(15,85),'<div><h2>'+ranks[g.foe.lv-1]+'</h2>'+para(counted(g.u.filter(u=>u.red===g.foe.red).length,'soldier')+' · '+counted(h.stock[6],'resident')+' · '+L('Active','قيد العمل')+' · '+counted(g.b.filter(b=>b.red===g.foe.red&&b.k===8&&b.active&&b.hp>0).length,'barracks'))+'</div>')+
   row(...[0,1,2,3].map(i=>icon(i,32)+h.stock[i]))+
   para(g.raid?L('Marching on your hall','يتقدّمون نحو مقرّك')+' · '+counted(g.raiders.length,'soldier'):
    muster.at>g.t?'Next muster in '+clock(muster.at-g.t)+' · '+estateNames[muster.lane]:
    L('Regrouping','إعادة تجميع القوات'))+
   actions(btn('View rival','rival','primary'),g.raid?btn('Find column','find'):btn('Orders','orders'),btn('Estates','estates'))+
   para('Raids repelled · '+(g.repelled??Math.max(0,g.wave-Number(g.raid)))+' &nbsp; / &nbsp; Raiders defeated · '+g.kills)+
   g.report.map(r=>lineRow('<bdi>'+clock(r.at)+'</bdi>',reportText(r.text,r.lord))).join(''):'')
  if(g.config&&!g.config.fog)for(let id of g.factions().filter(Boolean)){
   const side=g.side(id)
   if(g.seat(id)&&side.relief)body+=lineRow(label(lords[id===true?g.lord:side.lord]),L('Securing supplies','تأمين الإمدادات'),btn('Travel','visit:'+g.seat(id).id))
  }
  if(g.allies&&!g.config?.fog)body+=g.b.filter(b=>b.k===12).map(b=>lineRow(label(lords[b.red===true?g.lord:g.side(b.red).lord]),counted(g.side(b.red).stock[6],'resident'),btn('Travel','visit:'+b.id))).join('')
  if(g.config?.fog&&g.foe)body=para(L('Send a scout to reveal enemy forces. Grey markers show previously sighted buildings.','أرسل كشّافًا لكشف قوات العدو. تشير العلامات الرمادية إلى مبانٍ شوهدت سابقًا.'))+actions(btn('Estates','estates'),btn('Orders','orders'))
  if(g.foe&&g.config)body+=para(L('Diplomacy','الدبلوماسية'))+
   para(L('Stay 670 paces from opposing halls. New assaults are blocked. Earlier orders resume when peace ends.',
   'ابتعد 670 خطوة عن مقرات الخصم. تُمنع أوامر الهجوم الجديدة وتُستأنف الأوامر السابقة عند نهاية الهدنة.'))+
   (g.wagon?para(L('The wagon stops during a truce.','تتوقف العربة أثناء الهدنة.')):'')+actions(
   g.truce>g.t?btn(L('End truce','إنهاء الهدنة')+' · '+clock(g.truce-g.t),'warNow'):btn(L('Truce 60s · 75 gold','هدنة 60 ثانية · 75 ذهبًا'),'cease'),
   btn(L('Buy 20 food for 25 gold','شراء 20 طعامًا مقابل 25 ذهبًا'),'treaty'))
 }else if(d==='estates'){
  title='River estates'
  body=para('Send a swordsman or archer to the flag and hold the circle uncontested. A captured estate supplies goods every six seconds and lets you build within 470 paces.')+
   g.estates.map((e,i)=>lineRow(row(icon(estateRes[i],42),estateNames[i]),(e.owner>0?'Hartvale':e.owner<0?rivalLabel(g.estateClaimant(e)):'Neutral')+' · +'+(i===1?4:7)+' '+resources[estateRes[i]],btn('Travel','estate:'+i))).join('')+actions(btn('Full map','world'))
 }else if(d==='world'){
  title=label(regions[regionId])
  const selected=chosen().length
  const hint=mapOrder?L('Choose a destination','حدّد الوجهة')+' · '+counted(selected,'soldier'):'Tap to travel. Amber flags mark unclaimed estates.'
  const orders=selected?actions(chip(L('View','عرض'),'maporder:view',!mapOrder),chip('March','maporder:move',mapOrder==='move'),chip('Attack move','maporder:advance',mapOrder==='advance')):''
  body='<canvas id="overview" class="'+(mapOrder?'aiming':'')+'" width="1008" height="576"></canvas>'+mapLegend()+para(hint)+orders+actions(btn('Home','home'),g.foe&&(visible(g.foe)||g.foe.discovered)?btn(rivalLabel(),'rival'):'',btn('Estates','estates'),btn('Zoom in','in'),btn('Zoom out','out'))
 }else if(d==='building'){
  let detail=buildingDetail(b.k)
  if(b.k===9)detail=L('Counts towards watchtower objectives.','تُحتسب مستوياته ضمن أهداف أبراج المراقبة.')
  if(b.k===41)detail=L('Extra army slots','مقاعد إضافية للجيش')+' · '+8*b.lv
  title=(b.red?rivalLabel(b.red)+' · ':'')+(isSeat(b)?ranks[b.lv-1]:names[b.k])
  body=row(isSeat(b)&&b.lv<3?icon((b.lv-1)*2+Number(!!b.red),100,'frontier'):b.k===16?icon(10,80):b.k>=17?icon(spriteFor(b.k)[0],100,spriteFor(b.k)[1]):icon(b.k,100,'village'),'<div>'+para('Level '+b.lv+' &nbsp; · &nbsp; '+Math.ceil(b.hp)+' / '+b.max+' health')+para(b.left?'Under construction · '+Math.ceil(b.left)+'s':detail)+'</div>')+
   (labor[b.k]&&!b.left?para(b.off?'Work suspended':(b.active?L('Working','يعمل الآن'):L('Staff needed','العمال المطلوبون'))+' · '+counted(labor[b.k],'worker')):'')
  if(!b.left&&fortRange(b))body+=para(L('Range ','المدى ')+fortRange(b)+L(' · Arrow damage ',' · ضرر السهم ')+fortDamage(b))
  if(b.red)body+=actions(btn('Intelligence','raid'),btn('Attack with all','strike','danger'))
  else if(b.left)body+=para(L('Construction continues','البناء مستمر')+' · '+clock(b.left))
  else {
   if(b.id===g.orchardId&&b.k===14)body+=para(L('Priority worker · Manage in Council','عامل بالأولوية · يمكنك إدارة الأولوية من المجلس'))
   if(b.k===15)body+=actions(btn(b.closed?L('Open gate','فتح البوابة'):L('Close gate','إغلاق البوابة'),'gate'))
   if(postSlots(b))body+=para(L('Order archers here for cover and range. Posts','أرسل الرماة إلى هنا لزيادة الحماية والمدى. المواقع')+' · '+g.u.filter(u=>u.hp>0&&u.post===b.id).length+' / '+postSlots(b))
   if(b.hp<b.max)body+=actions(btn('Repair','repair'),price(fixCost(b)))
   if(b.lv<3&&b.k!==16)body+=actions(btn(isSeat(b)?'Raise '+ranks[b.lv]:'Upgrade','upgrade','primary'),price(upgradeCost(b)))+para(upgradeDetail(b.k))
   body+=actions(b.k===8?btn('Train','army'):b.k===7?btn('Trade','trade'):b.k===0?btn('Council','council'):'',labor[b.k]&&!b.small?btn(b.off?'Resume work':'Suspend','suspend'):'',b.k!==0?btn('Dismantle','remove','danger'):'')
  }
 }else if(d==='remove'){
  title='Dismantle '+names[b.k]+'?';body=para('Recover half the base materials. This cannot be undone.')+actions(btn(L('Keep','إبقاء'),'building'),btn('Dismantle','demolish','danger'))
 }else if(d==='menu'){
  title='Paused';body=pauseMenu()
 }else if(d==='help'){
  title='The steward’s guide'
  body=para(L('Build an orchard, a quarry and a barracks. Field panels keep time running. Use Pause to stop the game. Tap your hall to upgrade or the rival badge for reports.',
   'ابنِ بستانًا ومحجرًا وثكنة. يستمر اللعب أثناء فتح قوائم الميدان. استخدم زر الإيقاف لإيقاف الوقت. المس مقرّك للترقية أو شارة الخصم لقراءة التقارير.'))+
   para(L('After five seconds the side cards fold. Tap a badge to read it, then tap again for details.',
    'بعد خمس ثوانٍ تُطوى البطاقتان الجانبيتان. المس الأيقونة لقراءة الملخص، ثم المسها مجددًا للتفاصيل.'))+
   '<h3>Touch</h3>'+para('Drag to pan. Pinch to zoom. Tap a soldier to select, double tap for its type, or hold and drag a box. Tap ground to march or an enemy to attack. Shift adds troops and queues orders. Tap a numbered + to save a squad, hold to replace it. Tap the minimap to travel.')+
   '<h3>Mouse & keyboard</h3>'+para('Left drag selects. Right click moves or attacks. Shift queues moves or adds soldiers. Drag with the middle or right button to pan. Use WASD or arrows and the wheel. Ctrl + 1–9 saves a squad. Press its number to recall. Ctrl + A selects all.')+
   para('Q attack move · T patrol · F formation · X stop · H hold · Space center · Home hall · P pause · B build · R recruit')+
   para(L('Open Stores → Supply lines or press L to check deliveries and patrol a route. Classic games deliver directly.','افتح المخازن ثم خطوط الإمداد أو اضغط L لمراجعة الشحنات وتعيين دورية. في النمط الكلاسيكي تصل الموارد مباشرة.'))+
   para(L('Select troops and tap the Map label. Choose March or Attack move and tap a destination. Groups of four or more narrow into files to cross bridges and regroup beyond them.','حدّد الجنود والمس كلمة الخريطة. اختر مسير أو تقدّم وهاجم، ثم المس الوجهة. تعبر الفرق من أربعة جنود فأكثر الجسور في أرتال ثم تستعيد تشكيلها.'))+
   para(L('Open More for formations, patrol, Shift and unit types. Tap a type to command only those soldiers. All restores your selection. Use [ and ] to cycle types on a keyboard.','افتح «المزيد» للتشكيل والدورية والإضافة وأنواع القوات. المس نوعًا لقيادته وحده. اختر «الكل» لاستعادة التحديد الأصلي. استخدم مفتاحي القوسين المربّعين للتنقل بين الأنواع.'))+
   para(L('Use ↔ then drag a front line, or right-drag with troops selected. Reverse the drag to face the opposite way. ↩ retreats. Order archers to a friendly wall, tower or gate to garrison it.','اضغط ↔ واسحب خط الجبهة أو اسحب بزر الفأرة الأيمن بعد تحديد الجنود. اعكس اتجاه السحب لتغيير وجهتهم. زر ↩ للانسحاب. أرسل الرماة إلى سور أو برج أو بوابة لحراستها.'))+
   actions(btn('Back','close','primary'))
 }else if(d==='classic'){
  title='Choose a campaign';close=!g.end
  body=modes.map(([t,desc],i)=>lineRow('<div><h3 style="text-align:left">'+t+'</h3><span class="note">'+desc+'</span></div>',btn('Choose','choose:'+i))).join('')+para('Starting a campaign replaces the current save.')
 }else if(d==='confirm'){
  title=modes[tab][0];close=false
  body=para('Replace your saved game and begin a new campaign?')+actions(btn('Back','back'),btn('Begin','start:'+tab,'primary'))
 }else if(d==='boon'){
  title='Victory spoils';close=false
  body=para('The raid has broken. Choose a reward.')+grid(edicts.map((e,i)=>g.boons.includes(i)?'':card([1,9,0][i],e,['50% more timber and stone','30% more troop damage','Receive 180 gold and 50 honour'][i],'boon:'+i,null,'icons')))
 }else if(d==='end'){
  title=g.end==='Victory'?'The valley is yours':'Your keep has fallen';close=false
  body=row(icon(g.end==='Victory'?7:15,133))+para('Day '+(1+Math.floor(g.t/60))+' &nbsp; · &nbsp; '+L('Defeated','المهزومون')+' · '+counted(g.kills,'raider')+' &nbsp; · &nbsp; '+g.stock[7]+' honour')+actions(btn('Play again','start:'+g.mode,'primary'),btn('Campaigns','new'))
 }
 $('overlay').hidden=false
 const markup='<header><h1>'+title+'</h1>'+(close?'<button aria-label="Close" data-a="close">×</button>':'')+'</header>'+body
 if(refresh&&panelMarkup===markup)return
 panelMarkup=markup
 $('panel').innerHTML=markup
 localize($('panel'))
 if(previous?.focus){
  const match=[...$('panel').querySelectorAll('[data-a]')].find(el=>el.dataset.a===previous.focus)
  match?.focus({preventScroll:true})
 }
 $('panel').scrollTop=scroll
 if(d==='setup'){
  let rivals=[0,1].includes(setup.mode)?setup.rivals:1
  survey($('survey'),geography(setup.map,rivals,layouts[setup.map],setup.mode===4?siegeLayout:false),[3,5].includes(setup.mode)?0:rivals)
 }
 if(d==='graphics')previewField()
 if(d==='world'){hideNotice();chart($('overview'),false)}
}
function languageButton(){return btn(arabic?'English':'العربية','language','lang')}
function validSite(){
 return selection&&selection.hp>0&&g.b.includes(selection)&&visible(selection)
}
function refreshField(){
 if(!fieldRunning()||document.hidden)return
 hud()
 if(!dialog||dialog==='help')return
 if(dialog==='world'){chart($('overview'),false);return}
 // Avoid replacing an action under a finger during a live stock update.
 if($('panel').matches(':active')||$('panel').querySelector(':active'))return
 if((dialog==='building'||dialog==='remove')&&!validSite()){closePanel();return}
 show(dialog,true)
}
function action(a,amount){
 let [act,v]=a.split(':'),i=+v,b=selection
 if((dialog==='building'||dialog==='remove')&&!validSite()){closePanel();return}
 if(act==='retry'){retrySaves();return}
 if(act==='delete'){
  if(dialog==='saves'&&(deletion=manualCopy(i)))show('deleteSlot')
  return
 }
 if(act==='confirmdelete'){
  if(dialog!=='deleteSlot'||!deletion||deletion.i!==i)return
  const ok=removeManual(deletion)
  show('saves')
  notice(ok?L('Manual save deleted','حُذف الحفظ اليدوي'):L('Could not delete. Check the slot and retry.','تعذّر الحذف. راجع الخانة وأعد المحاولة.'))
  return
 }
 if(act==='cancelwrite'){
  if(dialog==='saves'&&pendingSlot?.i===i){slotId=i;show('cancelwrite')}
  return
 }
 if(act==='discardwrite'){
  if(dialog==='cancelwrite'&&pendingSlot?.i===i&&slotId===i){
   pendingSlot=null;saveIndicator();show('saves')
  }
  return
 }
 if(unsaved()&&['profile','deploy','start','launch','loadslot','replay','newcycle','restartwar','overwrite','writeslot'].includes(act)&&!save()){
  notice(L('Free device storage and retry saving first','وفّر مساحة على الجهاز ثم أعد محاولة الحفظ'));return
 }
 if(act==='language'){
  arabic=!arabic;storePref('hart.lang',L('en','ar'));direction();saveIndicator()
  for(let [id,html] of hudTemplate)$(id).innerHTML=html
  for(let e of document.querySelectorAll('[data-alt]'))e.setAttribute('aria-label',tr(e.dataset.alt))
  $('squad').dataset.state=''
  hideNotice()
  prepareEstateSigns();drawDock();hud();if(mode)command();render();if(dialog)show(dialog);return
 }
 if(hallAction(act,i))return
 if(act==='challenge'){if(dialog==='quests'&&g.challenge()){closePanel();notice(L('Earlier assault requested','طُلب تعجيل الغارة التالية'))}return}
 if(act==='raid'&&!g.foe&&g.goal){show('quests');return}
 if(act==='routes'){g.showSupply=!g.showSupply;closePanel();return}
 if(g.wagon&&(act==='wagon'||act==='convoy')){
  if(act==='convoy'){
   const team=escortWagon(g,chosen())
   if(!team.length){notice(L('Select available field troops first','حدّد جنودًا متاحين في الميدان أولًا'));return}
   selectUnits(team)
  }
  closePanel();centerOn(g.wagon);return
 }
 if(act==='incident'){
  const raid=freightBook(g).events[i]
  if(!raid)return
  closePanel();cam.z=Math.max(1.15,cam.z);centerOn(raid);g.effect('flag',raid,2);return
 }
 if(act==='route'||act==='escort'){
  const line=supplyLines(g).find(l=>l.b.id===i)
  if(!line)return
  if(act==='escort'){
   const guards=patrolLine(g,line,chosen())
   if(!guards.length){notice(L('Select available field troops first','حدّد جنودًا متاحين في الميدان أولًا'));return}
   selectUnits(guards);notice('Patrol route set')
  }
  g.showSupply=true;closePanel()
  const points=[line.start,...line.route],xs=points.map(p=>p.x),ys=points.map(p=>p.y)
  const left=Math.min(...xs),right=Math.max(...xs),top=Math.min(...ys),bottom=Math.max(...ys)
  // Leave room for the resource bar and selected company at either end of the screen.
  cam.z*=Math.min(1,.72*W/(right-left+130)/Z,.57*H/(bottom-top+130)/Z)
  constrain();centerOn({x:(left+right)/2,y:(top+bottom)/2+H*.045/Z})
  g.effect('flag',line.start,1.6);return
 }
 if(act==='maporder'){mapOrder=v==='view'?'':v;show('world');return}
 if(act==='filter'){filterCompany(i);return}
 if(act==='page'){recruitPage=i;show(dialog);return}
 if(act==='army'||act==='orders')recruitPage=0
 if(controls(act))return
 if(act==='close'||act==='back'){goBack();return}
 if(act==='cancel'){cancel();return}
 if(act==='speed'){speed=({1:2,2:3,3:.5,.5:1})[speed];hud();return}
 if(act==='menu'&&!dialog)save()
 if(act==='audio'){sound=!sound;storePref('hart.sound',sound?'on':'off');if(sound)wake();else pauseAudio();show('volume');return}
 if(act==='start'){
  selectRegion(0);let state=new Realm(i);state.started=true;changeRealm(state);return
 }
 if(act==='choose'){tab=i;show('confirm');return}
 if(act==='boon'){g.boons.push(i);if(i===2)g.earn([180,0,0,0,0,0,0,50]);g.pending=false;closePanel();return}
 if(act==='home'){resetView();closePanel();return}
 if(act==='in'||act==='out'){zoom(W/2,H/2,act==='in'?1.3:.77);closePanel();return}
 if(act==='tab'){tab=i;show('build');return}
 if(act==='build')tab=[1,0,2,2,2][g.tasks]??0
 if(act==='pick'||act==='group'){
  if(act==='group'&&!g.soldiers.some(u=>i===99||u.kind===i)){notice('No troops ready in this company');return}
  if(act==='pick'&&!g.can(costs[i])){g.spend(costs[i]);announce();return}
  closePanel();cancel();if(act==='group'){selectUnits(g.soldiers.filter(u=>i===99||u.kind===i));return}selectUnits([]);mode='place';pick=i;command();return
 }
 if(act==='volley'){
  const reason=volleyBlock()
  if(reason){notice(reason);return}
  closePanel();cancel();selectUnits([]);mode='volley';command();return
 }
 if(act==='refund'){if(g.queue.length)g.earn(trainCost[g.queue.pop().kind]);show('army');return}
 if(act==='train'){if(g.train(i)){show('army');notice(troopNames[i]+' added to training')}else announce();return}
 if(act==='quantity'&&dialog==='trade'){
  marketQuantity=v==='less'?Math.max(10,marketQuantity-10):v==='more'?marketQuantity+10:i
  show('trade');return
 }
 if(act==='buy'||act==='sell'){
  // Spend exactly what was quoted even if a harvest occurred during the tap.
  if(dialog!=='trade')return
  g.trade(i,act==='buy',amount??marketQuantity)
  show('trade');return
 }
 if(act==='orchard'||act==='foodBuy'){
  if(dialog!=='council')return
  if(act==='orchard')g.reserveOrchard(i===1)
  else if(!g.stock[3])g.trade(3,true)
  show('council');return
 }
 if(act==='ration'||act==='tax'){g[act]=i;show('council');return}
 if(act==='feast'){
  if(g.feast>g.t){notice(L('Feast ends in ','تنتهي الوليمة بعد ')+clock(g.feast-g.t));return}
  if(g.spend([15,0,0,35])){g.feast=g.t+60;g.stock[7]+=15;show('council');notice('The feast begins')}
  return
 }
 if(act==='upgrade'||act==='repair'||act==='suspend'){
  if(act==='upgrade'&&g.upgrade(b))cue('build')
  if(act==='repair'&&g.spend(fixCost(b))){b.hp=b.max;notice(L('Repairs complete','اكتمل الإصلاح'))}
  if(act==='suspend')b.off=!b.off
  g.staff();show('building');return
 }
 if(act==='visit'){
  const site=g.b.find(b=>b.id===i)
  if(site&&visible(site)){centerOn(site);closePanel()}
  return
 }
 if(act==='cease'||act==='treaty'){
  if(!g.foe||!g.config)return
  let cease=act==='cease'
  if(cease&&!g.canTruce()){notice(L('Wait for raids to end and both armies to withdraw 670 paces','انتظر انتهاء الغارات وابتعاد الجيشين 670 خطوة'));return}
  if(cease){
   if(!g.signTruce())return
  }else{
   const partner=g.side(g.foe.red)
   if(partner.stock[3]<45){notice(L('The rival refuses to sell','يرفض الخصم البيع'));return}
   if(!g.spend([25]))return
   partner.stock[0]+=25;partner.stock[3]-=20;g.stock[3]+=20
  }
  show('raid');return
 }
 if(act==='warNow'){g.endTruce();show('raid');return}
 if(act==='gate'){
  if(!b.closed&&(g.u.some(u=>dist(u,b)<77)||g.carts?.some(c=>dist(c,b)<77)||g.haulers?.some(c=>dist(c,b)<77)||g.wagon&&dist(g.wagon,b)<77)){notice(L('Clear the gate first','أخلِ البوابة أولًا'));return}
  b.closed=!b.closed;g.rev++;show('building');return
 }
 if(act==='demolish'){
  g.b.splice(g.b.indexOf(b),1);g.rev++;g.earn((b.paid||costs[b.k]).map(n=>Math.floor(n/2)));g.stock[6]=Math.min(g.stock[6],g.capacity);g.staff();closePanel();return
 }
 if(act==='assault'&&(!g.foe||!visible(g.foe)))return
 if(act==='rival'&&(!g.foe||!visible(g.foe)&&!g.foe.discovered))return
 if(act==='find'&&g.config?.fog)return
 if(act==='find'||act==='rival'||act==='estate'){
  let where=act==='rival'?g.foe:act==='find'?g.raiders.sort((a,b)=>dist(g.keep,a)-dist(g.keep,b))[0]:g.estates[i]
  if(where)centerOn(where)
  closePanel();return
 }
 if(['recall','assault','strike'].includes(act)){
  if(act==='strike'&&(!b||!visible(b)))return
  if(!g.soldiers.length){notice('Train troops first');return}
  let t=act==='strike'?b:act==='assault'?g.foe:null
  closePanel();selectUnits(g.soldiers)
  g.order(chosen(),t||{x:g.keep.x+171,y:g.keep.y+20},t?'advance':'move',formation,false,t?.id);return
 }
 show(act)
}
function resetView(){Object.assign(cam,{x:804,y:center,z:1});constrain()}
function volleyBlock(){
 if(g.truce>g.t)return L('Truce ends in ','تنتهي الهدنة بعد ')+clock(g.truce-g.t)
 if(g.volley>g.t)return L('Volley ready in ','يتاح وابل السهام بعد ')+clock(g.volley-g.t)
 if(g.stock[7]<15)return L('Honour needed','الشرف المطلوب')+' · '+g.stock[7]+' / 15'
 return ''
}
function tap(p){
 if(mode==='volley'){
  const reason=volleyBlock()
  if(reason)notice(reason)
  else{
   let hits=0
   if(g.barrage(p,u=>{if(visible(u))hits++})){
    cue('build')
    notice(hits?L('Visible targets hit','إصابات مرئية')+' · '+counted(hits,'enemy'):
     L('Volley fired · No visible hits','أُطلق الوابل · لا إصابات مرئية'))
   }else announce()
  }
  cancel();return
 }
 if(mode==='place'){
  rejectedSite=null
  let failed=false
  if(pick===16&&!start){
   const reason=g.placementError(16,p,null,false,false,!!g.config?.fog)
   if(reason){g.msg=reason;failed=true}
   else{start=p;command()}
  }else if(g.build(pick,p,start)){cue('build');cancel()}
  else failed=true
  if(failed)rejectedSite={x:p.x,y:p.y,until:performance.now()+900}
  announce();hud();return
 }
 }
function engage(){wake();g.started=true}
document.addEventListener('click',e=>{
 if(!ready)return
 const button=e.target.closest('[data-a]')
 let a=button?.dataset.a
 if(e.target===$('overlay')&&$('panel').querySelector('header button'))a='close'
 if(e.target.id==='overview'){
  let r=e.target.getBoundingClientRect()
  const x=(e.clientX-r.left)/r.width*MW,y=(e.clientY-r.top)/r.height*MH
  if(mapOrder&&picked.size){
   let p=g.estates.find(t=>dist(t,{x,y})<=126)||{x,y}
   const grid=nav(g,false)
   if(grid[cell(p.x,p.y)]){
    const next=at(free(grid,p))
    if(dist(p,next)>113){notice('Choose open ground or a bridge');return}
    p=next
   }
   engage();g.order(chosen(),p,mapOrder,formation,queuing||e.shiftKey)
   patrol=advance=deployLine=false;linePreview=null
   closePanel();announce();hud();save();return
  }
  cam.x=x;cam.y=y
  cam.z=Math.max(cam.z,.85);constrain();closePanel();return
 }
 if(!a)return
 const badge=e.target.closest('#task,#raid')
 if(badge&&!dialog&&badge.classList.contains('folded')){
  wake();setBadge(badge.id,true);cue();return
 }
 const wasPlaying=!dialog
 if(wasPlaying||a==='close'&&dialog==='title')engage()
 else if(a!=='audio')wake()
 action(a,button?.dataset.amount===undefined?undefined:Number(button.dataset.amount));cue();announce();hud()
 if((wasPlaying||!dialog||a.startsWith('buy:')||a.startsWith('sell:'))&&a!=='retry')save()
})
const hudTemplate=['brand','lord'].map(id=>[id,$(id).innerHTML])
for(let e of document.querySelectorAll('[aria-label]'))e.dataset.alt=e.getAttribute('aria-label')
bindInput()
window.onresize=()=>{
 layout()
 if(ready&&dialog){render();if(dialog==='graphics')show(dialog)}
}
document.onvisibilitychange=()=>{
 if(document.hidden){save();pauseAudio();if(ready&&fieldRunning()&&g.started)show('menu')}
 else {last=0;if(audio)wake()}
}
function frame(ms){
 let dt=last?Math.min((ms-last)/1000,.15):0;last=ms
 if(fieldRunning()&&!document.hidden){
  const measuring=g.started&&fieldTiming.last>0
  const startTime=performance.now()
  if(g.started)fieldTiming.record(ms)
  if(!dialog){tickBadges(dt);keyboardPan(dt)}
  time+=dt*(g.started?speed:1)
  if(g.started){
   let wave=g.wave
   acc+=dt*speed
   while(acc>=.05&&!g.end&&!g.pending){fieldTick();acc-=.05}
   if(g.wave!==wave&&!g.config?.fog)cue('attack')
   if(g.pending||g.end){
    cancel();cue(g.end==='Fallen'?'lost':'win');show(g.end?'end':'boon');save()
   }
   announce()
  }
  const drawTime=performance.now()
  render()
  if(measuring)fieldTiming.cost(startTime,drawTime)
 }
 requestAnimationFrame(frame)
}
function drawDock(){
 $('map').querySelector('b').textContent=tr('Map')
 $('dock').innerHTML=['Build','Army','Orders','Trade','Council'].map((t,i)=>'<button data-a="'+['build','army','orders','trade','council'][i]+'">'+icon([10,13,9,7,7][i],36,i===3?'village':'icons')+'<span>'+t+'</span>'+'</button>').join('')
 localize($('hud'))
}
Promise.all(['village','people','valley','icons','grass','frontier','march','army','guild','citadel','workers','troops'].map(getPic).concat(document.fonts.load('bold 17px naskh'))).then(()=>{
 prepareEstateSigns();landscape();layout()
 drawDock()
 reserveSpace();ready=true;hud();render();$('loading').hidden=true
 if(g.end||g.pending)closePanel()
 else show(g.started?'menu':'title')
 setInterval(()=>{refreshField();updateScore()},350);setInterval(save,4000)
 requestAnimationFrame(frame)
}).catch(err=>{$('loading').innerText=tr('Loading failed. Reopen the game.');console.error(err)})
