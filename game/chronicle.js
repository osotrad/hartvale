'use strict'
const chapters=[
 ['Ashes of the Crown','رماد التاج'],['Lords of the Valley','أسياد الوادي'],['The Winter Rebellion','ثورة الشتاء'],['War of the Five Houses','حرب البيوت الخمسة'],['The Last Crown','التاج الأخير']]
const chapterOf=n=>Math.min(4,Math.floor((n-1)/5))
// title, translated title, briefing, translated briefing, battlefield, primary objective, optional objectives
const missions=[null,
 ['The Empty Throne','العرش الخالي','The king is dead. Thirty refugees wait outside your timber hall. Plant orchards, build cottages and keep loyalty above 64.','مات الملك. ينتظر ثلاثون لاجئًا أمام دارك الخشبية. ازرع البساتين وابنِ الأكواخ وأبقِ الولاء فوق 64.',0,'population30','loyalty80','food90'],
 ['Bread and Timber','الخبز والخشب','The miller has kept a handful of grain. Give her a field, a windmill and a bakery. Our last wagon must leave before the frost.','خبّأت الطحّانة حفنة من القمح. وفّر لها حقلًا وطاحونة ومخبزًا. لا بد أن تنطلق آخر عربة قبل الصقيع.',1,'bread72','wood100','loyalty90'],
 ['Wolves at the Gate','ذئاب عند البوابة','A rider brings an arrow stamped with the royal seal. Raise a barracks and repel the first assault. Who pays these raiders?','جاء فارس بسهم يحمل ختم الملك. ابنِ ثكنة وصدّ الهجوم الأول. من يدفع لهؤلاء الغزاة؟',2,'raid1','army6','intact'],
 ['The First Wall','السور الأول','Our sentries saw torches beyond the marsh. Raise a gate and two stretches of wall. Keep them standing through two attacks.','لمح الحرّاس مشاعل خلف المستنقع. شيّد بوابة وقطعتين من السور وحافظ عليها حتى تصدّ هجومين.',3,'wall','tower2','intact'],
 ['The Broken Bridge','الجسر المكسور','The raiders answer to Garran. Secure King’s Ford and destroy his hall before he can burn the ledgers.','يأتمر الغزاة بأوامر غاران. سيطر على مخاضة الملك ودمّر مقرّه قبل أن يحرق السجلات.',4,'ford','army8','intact'],
 ['Two Banners','رايتان','Elara offers recognition to whichever house can shelter the most families. Outgrow her town while protecting your own.','تبايع إيلارا من يؤوي أكبر عدد من العائلات. اجعل قريتك تفوق بلدتها سكانًا واحمِ أهلها.',5,'rival','loyalty85','tower2'],
 ['The Iron Hills','تلال الحديد','Occupy Pinewatch and keep the smithies running. The court has ordered thirty bars of steel.','استولِ على مرصد الصنوبر وأبقِ ورش الحدادة عاملة. طلب البلاط ثلاثين سبيكة فولاذ.',6,'steel','gold130','army10'],
 ['The Merchant’s Bargain','صفقة التاجر','Our convoy departs when a market opens. Clear the central road and keep an escort beside the wagon until it reaches the ford.','تنطلق قافلتنا حين يفتح السوق. أمّن الطريق الأوسط ورافق العربة بجنودك حتى المخاضة.',7,'escort','intact','food120'],
 ['A Crown of Thorns','تاج الشوك','Cedric is held at Amber Fields. Take the estate. Free him for an alliance or seize his treasury. Your decree will stand.','سيدريك أسير في حقول الكهرمان. استولِ عليها ثم أطلق سراحه لقاء تحالف أو صادر خزانته. لن يُنقض مرسومك.',8,'amber','loyalty85','army9'],
 ['Siege of Blackwater','حصار بلاكووتر','The river lord guards the royal accounts behind a double wall. Protect your siege crews and bring down the fortress.','يحرس سيد النهر حسابات الملك وراء سور مزدوج. احمِ طواقم الحصار وأسقط القلعة.',9,'siege','intact','army12'],
 ['The Long Winter','الشتاء الطويل','Frost halves orchard and bakery deliveries. Honey and meat keep their full yield. Hold 120 food at or after the thaw, three minutes in.','يخفّض الصقيع شحنات البساتين والمخابز إلى النصف. يبقى إنتاج العسل واللحوم كاملًا. ادّخر 120 طعامًا عند ذوبان الثلج بعد ثلاث دقائق أو بعدها.',10,'winter','population30','loyalty80'],
 ['The People’s Revolt','ثورة الشعب','The regent taxed the valley twice. Lower taxes, feed your people and build cottages. A feast can help restore loyalty.','جبى الوصي الضريبة مرتين. خفّض الضرائب وأطعم السكان وابنِ الأكواخ. تساعدك الوليمة على استعادة الولاء.',11,'peace','gold100','food150'],
 ['Poisoned Wells','آبار مسمومة','The poisoned wells are closed. Build two separate wells, staff a healer’s hut and bring the village back to 26 residents.','أُغلقت الآبار المسمومة. شيّد بئرين منفصلتين وشغّل دار علاج وأعد عدد السكان إلى 26 نسمة.',12,'water','loyalty90','wood120'],
 ['The Traitor Within','الخائن بيننا','A court clerk is selling patrol routes. Occupy two estates, then hold them through the second raid to trap his messenger.','يبيع كاتب البلاط مسارات الدوريات. سيطر على إقطاعيتين واحتفظ بهما حتى نهاية الغارة الثانية لإيقاف رسوله.',13,'spy','intact','army10'],
 ['The Burning North','الشمال المشتعل','Two northern banners march together. Break their garrison, then take their shared fortress.','تزحف رايتان شماليتان معًا. اهزم الحامية ثم أسقط حصنهما المشترك.',14,'burn','intact','army15'],
 ['Fields of Steel','حقول الفولاذ','Fight on the open plain. Draw the cavalry onto your pikes and protect the archers.','قاتل في السهل المفتوح. استدرج الفرسان نحو رماحك واحمِ الرماة.',5,'kills18','army12','intact'],
 ['The Silent Road','الطريق الصامت','Every crossing carries grain to the regent. Hold all three at once to cut his supply line.','عبر كل معبر يصل القمح إلى الوصي. سيطر على المعابر الثلاثة معًا لقطع الإمداد.',3,'all','army14','gold180'],
 ['The Mountain Fortress','حصن الجبل','Aldric has sealed the pass. Breach the ramparts and destroy his seat above the valley.','أغلق ألدريك الممر. اخترق الأسوار ودمّر مقرّه المطلّ على الوادي.',6,'siege','tower3','army16'],
 ['The Price of Honour','ثمن الشرف','Your ally’s village is surrounded. End three raids and choose whether to send relief or claim the land.','حوصرت قرية حليفك. صدّ ثلاث غارات واختر بين إرسال الإغاثة وضمّ الأرض.',1,'raid3','loyalty85','intact'],
 ['The Red Alliance','التحالف الأحمر','The three houses share a war chest. Capture two crossings and strike their capital while the armies are divided.','تتقاسم البيوت الثلاثة خزينة حرب واحدة. استولِ على معبرين واضرب عاصمتها حين تتفرق الجيوش.',15,'alliance','intact','army18'],
 ['Return to Hartvale','العودة إلى هارتفيل','The old city is ash. Raise a royal keep and bring forty citizens home.','صارت المدينة القديمة رمادًا. شيّد قلعة ملكية وأعد أربعين مواطنًا إلى الديار.',0,'capital','loyalty95','gold200'],
 ['The King’s Secret','سر الملك','Three archives reveal the king was murdered by Malrec. Search every estate and carry the evidence to a chapel.','تكشف ثلاثة سجلات أن مالريك قتل الملك. فتّش كل إقطاعية وانقل الأدلة إلى كنيسة.',12,'archives','intact','army14'],
 ['The Great Siege','الحصار الكبير','Malrec has called every banner to the river. Survive five assaults. Your people must see the dawn.','استدعى مالريك كل الرايات إلى النهر. اصمد أمام خمس هجمات حتى يرى أهلك الفجر.',9,'raid5','intact','population35'],
 ['The Broken Crown','التاج المكسور','The regent waits behind the palace gates. Break his seat of power and choose who shall rule the valley.','ينتظر الوصي وراء أبواب القصر. حطّم عرشه واختر من سيحكم الوادي.',15,'siege','intact','army20']
]
const objectiveLabels={
 population:['Residents','السكان'],wood:['Timber','الخشب'],army:['Serving soldiers','الجنود في الخدمة'],food:['Stored food','مخزون الطعام'],tower:['Watchtower levels','مستويات أبراج المراقبة'],gold:['Gold','الذهب'],loyalty:['Loyalty','الولاء'],kills:['Enemies defeated','الأعداء المهزومون'],bread:['Bake food','إنتاج الخبز'],raid:['Repel attacks','صدّ الهجمات'],
 intact:['Hall at full health','المقر بكامل صحته'],wall:['Gate, two walls and two raids','بوابة وسوران وصدّ غارتين'],ford:['Hold the ford and destroy the rival hall','امتلك المخاضة ودمّر مقر الخصم'],rival:['Reach 30 people and lead by 5','بلغ 30 نسمة وتفوّق بخمسة'],steel:['Hold Pinewatch with 30 steel','امتلك مرصد الصنوبر و30 فولاذًا'],escort:['Escort the wagon to the ford','رافق العربة إلى المخاضة'],amber:['Capture Amber Fields','استولِ على حقول الكهرمان'],siege:['Destroy the enemy hall','دمّر مقر العدو'],winter:['Survive 3 min with 120 food in reserve','اصمد 3 دقائق وادّخر 120 طعامًا'],peace:['Reach 95 loyalty and 24 residents','بلغ 95 ولاءً و24 ساكنًا'],water:['Two wells, healer and 26 residents','بئران ودار علاج و26 ساكنًا'],spy:['Hold 2 estates after 2 raids','امتلك إقطاعيتين بعد غارتين'],burn:['Kill 10 and destroy the hall','اهزم 10 جنود ودمّر المقر'],all:['Hold all three estates','امتلك الإقطاعيات الثلاث'],alliance:['Hold 2 estates and destroy the hall','امتلك إقطاعيتين ودمّر المقر'],capital:['Royal keep and 40 residents','قلعة ملكية و40 ساكنًا'],archives:['Visit all flags and staff a chapel','سيطر على كل علم مرة وشغّل كنيسة'],wealth:['Store 450 gold and 350 food in 12 min','ادّخر 450 ذهبًا و350 طعامًا خلال 12 دقيقة'],skirmish:['Hold 3 flags for 60s or raze the rival hall','احتفظ بالأعلام 60 ثانية أو دمّر المقر'],endless:['Survive the waves','اصمد أمام الموجات']
}
const activeWells=g=>g.b.filter(b=>!b.red&&b.k===27&&b.active).length
function progress(g,id){
 const {stock:s,estates:e}=g,has=i=>e[i].owner===1,held=e.filter(x=>x.owner===1).length
 let key=id.replace(/\d+$/,''),need=Number(id.slice(key.length))||1
 const raids=g.conquered?Math.max(5,g.wave):g.wave-Number(g.raid),fallen=!g.foe||g.foe.hp<=0
 let v=({population:s[6],wood:s[1],food:s[3],gold:s[0],army:g.soldiers.length,loyalty:g.loyalty,tower:g.count(9),kills:g.kills,bread:g.baked||0,raid:raids,
 intact:g.keep.hp===g.keep.max,wall:g.count(15)&&g.count(16)>=2&&raids>=2,ford:has(1)&&fallen,rival:s[6]>=30&&s[6]>=g.enemy.stock[6]+5,steel:has(0)&&s[5]>=30,escort:g.wagon?.done,amber:has(2),siege:fallen,winter:g.t>=180&&s[3]>=120,peace:g.loyalty>=95&&s[6]>=24,water:activeWells(g)>=2&&g.count(28)&&s[6]>=26,spy:held>=2&&raids>=2,burn:g.kills>=10&&fallen,all:held===3,alliance:held>=2&&fallen,capital:g.keep.lv===3&&s[6]>=40,archives:e.every(x=>x.visited)&&g.count(11)>0,wealth:s[0]>=450&&s[3]>=350,skirmish:fallen||g.domination>=60,endless:false})[key]
 return {v:Number(v||0),need,key,done:v>=need}
}
const lords=[['Aldric','ألدريك'],['Elara','إيلارا'],['Garran','غاران'],['Veyron','فيرون'],['Isolde','إيزولد'],['Oswin','أوزوين'],['Cedric','سيدريك'],['Malrec','مالريك']]
const levels=[['Story','قصصي'],['Easy','سهل'],['Normal','عادي'],['Hard','صعب'],['Brutal','وحشي']]
const games=[['Skirmish','مناوشة'],['Conquest','فتح'],['Survival','بقاء'],['Peaceful kingdom','مملكة آمنة'],['Siege master','سيد الحصار'],['Economic challenge','تحدّي الاقتصاد'],['Kingdom wars','حروب الممالك']]
const regions=[
 ['Hartvale','هارتفيل',510,1280,2050,0],['Millbrook','جدول الطاحونة',430,1050,1910,1],['Wolfwood','غابة الذئاب',670,1470,2110,2],['Fenwatch','مرصد الأهوار',390,1360,1880,3],
 ['King’s Reach','أرض الملك',540,1200,2190,4],['Roseplain','سهل الورد',350,1110,1730,5],['Iron Pass','ممر الحديد',800,1290,1780,6],['Salt Harbour','ميناء الملح',470,980,2150,7],
 ['Amber Fields','حقول الكهرمان',490,1520,1980,1],['Blackwater','بلاكووتر',420,1280,2180,3],['Frostmere','بحيرة الجليد',690,1130,1800,8],['Oakmarket','سوق السنديان',650,1510,2190,2],
 ['White Abbey','الدير الأبيض',390,970,1670,8],['Hidden Road','الطريق الخفي',730,1340,2070,6],['Northwatch','مرصد الشمال',410,1210,1750,7],['Crownfall','سقوط التاج',780,1370,2120,4]]
selectRegion()
function prepareSiege(r,n){
 const hall=r.foe,front=hall.x-495,rear=hall.x+465,north=center-465,south=center+465
 // Finished scenario structures should not consume AI supplies or build time.
 function curtain(x,y,X,Y){
  const count=Math.ceil(Math.hypot(X-x,Y-y)/340)
  const point=i=>({x:x+(X-x)*i/count,y:y+(Y-y)*i/count})
  for(let i=0;i<count;i++){
   const a=point(i),b=point(i+1)
   const wall=r.add(16,(a.x+b.x)/2,(a.y+b.y)/2,true)
   wall.a=a;wall.b=b;wall.hp=wall.max=Math.ceil(130+dist(a,b)*1.45)
  }
 }
 function gateLine(x){
  r.add(15,x,center,true)
  curtain(x,north,x,center-40)
  curtain(x,center+40,x,south)
 }
 gateLine(front)
 if(n===10)gateLine(hall.x-295)
 for(const y of [north,south]){
  r.add(9,front,y,true)
  curtain(front,y,rear,y)
 }
 curtain(rear,north,rear,south)
 hall.lv=n===24?3:2
 hall.max+=550*(hall.lv-1);hall.hp=hall.max
 r.earn([160,140,60,100,0,14])
 if(!n){
  r.add(8,990,center-130);r.add(10,680,center-170)
  for(const [i,kind] of [2,17,19,15,12,12,1,1].entries())
   r.unit(kind,967+(i%4)*(i<4?70:49),center+25+Math.floor(i/4)*65)
 }
}
function setupBattle(config){
 const {mode,mission:n,map,difficulty:d,lord,perks=[],choices={}}=config
 const layout=n?0:config.layout??layouts[map]??0
 const rivals=n===15?2:n===20?3:[0,1].includes(mode)?config.rivals||1:1
 const fortified=(!n&&mode===4||fortifiedMissions.has(n))?siegeLayout:false
 selectRegion(map,rivals,layout,fortified)
 const safe=[1,2,11,12,13,21].includes(n)||[3,5].includes(mode)
 const r=new Realm(safe?3:mode===2?2:1)
 r.config={...config,layout,rivals,fortified}
 r.goal=n?missions[n][5]:['skirmish','siege','endless',null,'siege','wealth','siege'][mode]
 r.difficulty=d;r.lord=lord;r.domination=0;r.baked=0
 if(n||mode===5)r.stock=household().stock
 if(n===12)r.loyalty=33
 if(n===13)r.loyalty=48
 if(n===8){
  r.wagon={x:930,y:center,hp:160,done:false}
  // Divert a member of the starting force to scout the ford. No free units.
  const scout=r.u.find(u=>u.red===true&&u.kind===0)
  scout.scout=true
  r.issue(scout,{x:r.estates[1].x,y:r.estates[1].y,cmd:'advance'})
 }
 // Hard and Brutal assault defenders muster for at least two minutes.
 // Preserve the longer opening for the first chapter and staggered allies.
 const opening=n&&n<=5?165:115
 r.next=assaultMissions.has(n)&&d>=3?Math.max(120,opening):opening*[1.9,1.35,1,.8,.66][d]
 if(fortified)prepareSiege(r,n)
 if(n){
  if(perks.includes(0))r.earn([30,40,0,50])
  if(perks.includes(1))r.unit(1,995,1280)
  if(perks.includes(2))r.earn([0,0,55,0,0,6])
  if(perks.includes(3))r.earn([0,0,0,0,0,0,0,15])
  for(let j of [9,19])if(n>j&&choices[j]!==undefined){
   if(choices[j])r.earn([85,30,0,10])
   else for(let k=0;k<2;k++)r.unit(k,1020+(j-9)*6,1240+55*k).selfSupplied=true
  }
 }
 if(mode===6)r.earn(config.tribute)
 openCoalition(r,rivals)
 r.staff();reveal(r)
 return r
}
// The merchant uses a civilian route. Enemy structures are solid even where
// an attacking soldier would be allowed to plan a breach.
const escortRadius=215,fordRadius=30
function planConvoy(g){
 const w=g.wagon,goal=g.estates[1]
 const m=civilianGrid(g,false)
 w.rev=g.rev
 w.route=m[cell(w.x,w.y)]?[]:path(m,w,goal)
 w.blocked=!w.route.length||dist(w.route.at(-1),goal)>fordRadius
 if(w.blocked)w.route=[]
}
function escortWagon(g,selected=[]){
 const w=g.wagon
 if(!w||w.done)return []
 const fit=u=>!u.red&&u.hp>0&&!u.post&&!u.garrison&&!siegeRoles.has(u.kind)
 const team=selected.length?selected.filter(fit):g.soldiers.filter(u=>fit(u)&&u.cmd==='guard'&&!u.aim&&!u.supplyPost&&!u.patrol)
  .sort((a,b)=>dist(a,w)-dist(b,w)).slice(0,3)
 for(const u of team){
  g.issue(u,{x:w.x,y:w.y,cmd:'advance'})
  u.convoy=true
 }
 w.check=0
 return team
}
function convoyStatus(g){
 const w=g.wagon
 if(w.done)return 'arrived'
 if(g.truce>g.t)return 'peace'
 if(!g.count(7))return 'market'
 if(w.blocked)return 'blocked'
 if(!g.soldiers.some(u=>u.hp>0&&!u.garrison&&dist(w,u)<escortRadius))return 'waiting'
 return 'moving'
}
// Rebuild from stable IDs after loading. Reserve the slot of a guard in combat.
function escortRanks(g,w,p){
 const guards=g.soldiers.filter(u=>u.convoy&&u.hp>0).sort((a,b)=>a.kind-b.kind||a.id-b.id)
 if(!guards.length)return
 const grid=troopGrid(g,false),angle=Math.atan2(p.y-w.y,p.x-w.x)
 const dx=Math.cos(angle),dy=Math.sin(angle)
 for(let i=0;i<guards.length;i++){
  const u=guards[i]
  if(u.aim)continue
  const row=Math.floor((i-1)/2),side=i?(i%2?-1:1)*(66+Math.floor(row/5)*36):0
  const front=i?42-(row%5)*38:100
  // Fold the flanks into a file where walls, gates or the bank limit space.
  let target=w
  for(const [ahead,across] of [[front,side],[front,side*.5],[85-i*31,0]]){
   const point={x:w.x+dx*ahead-dy*across,y:w.y+dy*ahead+dx*across}
   if(dist(w,point)<escortRadius&&clearLine(grid,w,point)){target=point;break}
  }
  if(dist(u.home,target)>26||u.cmd==='guard'&&dist(u,w)>escortRadius)
   g.assign(u,{x:target.x,y:target.y,cmd:'advance'})
 }
}
function advanceConvoy(g,dt){
 const w=g.wagon,goal=g.estates[1]
 if(!w||w.done)return
 if(w.rev!==g.rev||!w.route)planConvoy(g)
 const ready=g.count(7)>0,peace=g.truce>g.t
 if(ready&&!peace)w.departed=true
 if(!peace&&w.departed&&g.u.some(u=>u.red&&u.hp>0&&dist(w,u)<130)){
  w.hp=Math.max(0,w.hp-dt*7)
  if(!w.hp){g.end='Fallen';return}
 }
 if(!(w.check>g.t)){
  w.check=g.t+.5
  escortRanks(g,w,w.route[0]||goal)
  for(const u of g.u){
   // A scout must actually see the wagon. An unseen convoy gets no pursuit.
   if(!peace&&w.departed&&u.red&&u.scout&&!u.raid&&!u.aim&&dist(u,w)<415)
    g.issue(u,{x:w.x,y:w.y,cmd:'advance'})
  }
 }
 if(convoyStatus(g)!=='moving')return
 const p=w.route[0]
 if(p){
  const f=Math.min(1,dt*37/Math.max(.001,dist(p,w)))
  w.x+=(p.x-w.x)*f;w.y+=(p.y-w.y)*f
  if(f===1)w.route.shift()
 }
 w.done=dist(w,goal)<=fordRadius
}
function checkBattle(g,dt){
 if(!g.config||!g.goal||g.end==='Fallen')return
 for(let e of g.estates)if(e.owner===1)e.visited=true
 if(!(g.truce>g.t))g.domination=g.estates.every(e=>e.owner===1)?g.domination+dt:0
 if(g.wagon){
  advanceConvoy(g,dt)
  if(g.end==='Fallen')return
 }
 if(g.goal==='wealth'&&g.t>720){g.end='Fallen';return}
 if(g.conquered&&['burn','kills18'].includes(g.goal)||progress(g,g.goal).done){g.end='Victory';g.pending=false}
}

// Coalition members share scouting and front lines but have separate workforces, stores and recruitment.
function openCoalition(g,count){
 if(!g.foe||count<2)return
 g.allies={}
 for(let id=2;id<=count;id++){
  let y=id===2?450:MH-450,x=MW-760
  g.allies[id]={...household(),lord:(g.lord+id-1)%8,draft:0,think:2+id,next:g.next+28*(id-1)}
  g.add(12,x,y,id)
  g.add(1,x+134,y+99,id);g.add(2,x+210,y-82,id)
  for(let k=0;k<3;k++)g.unit(k===2?1:0,x-156+11*k,y+35+k*33,id)
 }
 g.staff()
}
function planAlly(g,id){
 const h=g.side(id),home=g.seat(id)
 if(!home||g.t<h.think)return
 h.think=g.t+[9,7,5,4,3][g.difficulty]
 const recovering=manageSupplies(g,id)
 const plan=[14,3,7,8,1,14,2,9,4,5,6,10,1,11,8,30]
 const roster=g.b.filter(b=>b.red===id)
 let have=k=>roster.filter(b=>b.k===k).length
 let k=have(2)?plan.find((k,i)=>have(k)<=plan.slice(0,i).filter(z=>z===k).length):2
 if(!recovering&&k&&g.can(costs[k],id))for(let i=0;i<55;i++){
  let r=165+35*Math.sqrt(i*1.6),a=i*2.4
  if(g.build(k,{x:home.x+Math.cos(a)*r,y:home.y+Math.sin(a)*r},null,id))break
 }
 let reserve=g.u.filter(u=>u.red===id&&!u.raid&&!(u.escortUntil>g.t))
 if(!recovering&&h.queue.length<2&&g.count(8,id)&&(!k||h.stock[0]>32||reserve.length<6)){
  if(g.train(rivalDrafts[h.lord][h.draft%5],id)||g.train(0,id))h.draft++
 }
 if(!recovering&&home.lv<3&&h.stock[0]>100)g.upgrade(home)
 if(g.truce>g.t)return
 let threat=g.soldiers.find(u=>(!g.config.fog||u.exposed)&&dist(home,u)<500)
 if(threat){
  for(let u of reserve)g.issue(u,{x:threat.x,y:threat.y,cmd:'advance'})
 }else if(!recovering&&g.t>=h.next&&reserve.length>=4&&!g.raiding(id)){
  for(let u of reserve.slice(0,Math.ceil(reserve.length*.75))){
   g.sendRaid(u,id===2?0:2)
  }
  h.next=g.t+140
  if(!g.seat(true))g.wave++
 }
}
