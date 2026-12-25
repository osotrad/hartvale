'use strict'
let chapter=chapterOf(Math.min(24,Object.keys(book.stars).length+1)),selectedMission=1
let setup={mode:0,difficulty:2,map:4,lord:0,fog:false,rivals:1},recruitPage=0,slotId=0
const perkSlots=()=>book.cycle?3:Math.min(3,Object.keys(book.stars).length)
const effectiveLevel=()=>Math.min(4,setup.difficulty+book.cycle)
const totalStars=()=>Object.values(book.stars).reduce((a,b)=>a+b,0)
function changeRealm(state){
 cancel();g=state;speed=1;acc=0;formation=0;lastArchive=g.t;recruitPage=0
 selectUnits([]);landscape();resetView();hud();render();closePanel();save()
}
function startConfig(cfg){
 let state=setupBattle(cfg)
 state.started=true
 changeRealm(state)
}
const chip=(name,act,active=false)=>btn(name,act,active?'active':'')
function panorama(n,title){
 const offset=[1.2,25,48,71,97][chapterOf(n)]
 return '<div class="vista chapter" style="--band:'+offset+'%"><strong>'+title+'</strong></div>'
}
function dossier(n){
 let a=missions[n]
 return panorama(n,label(regions[a[4]]))+para(L(a[2],a[3]))+
 a.slice(5).map((id,i)=>{
  let k=id.replace(/\d+$/,''),q=id.slice(k.length)
  return lineRow(i?'☆':'◆',label(objectiveLabels[k])+' '+q)
 }).join('')+(n>9?para([9,19].filter(j=>n>j).map(j=>book.choices[j]?L('Seized treasure','خزانة مصادرة'):L('Allied reinforcements','تعزيزات الحلفاء')).join(' · ')):'')
}
function decision(n){
 return para(n===9?L('Cedric offers his sword. Your choice binds future missions.','يعرض سيدريك سيفه. سيلزمك قرارك في المهمات القادمة.'):L('The council awaits your answer.','ينتظر المجلس قرارك.'))+
 actions(btn(n===9?L('Free Cedric','أطلق سراح سيدريك'):L('Send relief','أرسل الإغاثة'),'vow:'+n+'0','primary'),btn(n===9?L('Seize his gold','صادر ذهبه'):L('Annex the land','ضمّ الأرض'),'vow:'+n+'1','danger'))
}
function tributeLabel(resource,amount){
 return '<span class="tribute">'+icon(resource,23)+'<bdi dir="ltr">+'+amount+'</bdi> '+tr(resources[resource])+'</span>'
}
function startingBonus(){
 const goods=warTribute().map((amount,i)=>amount?tributeLabel(i,amount):'').join('')
 return '<div class="warBonus">'+L('Starting bonus','مكافأة البداية')+' · '+(goods||L('None','لا شيء'))+'</div>'
}
function warPanel(){
 const united=kingdomUnited()
 const provinces=regions.slice(0,provinceCount).map((region,i)=>{
  const held=book.land.includes(i)
  const content='<strong>'+(held?'✓ ':'')+label(region)+'</strong>'+tributeLabel(provinceResource(i),provinceYield)
  return held?'<button disabled class="action">'+content+'</button>':btn(content,'province:'+i)
 }).join('')
 const count='<bdi dir="ltr">'+book.land.length+' / '+provinceCount+'</bdi>'
 const status=united?L('The twelve provinces are united.','اتّحدت المقاطعات الاثنتا عشرة.'):L('Provinces held','المقاطعات الخاضعة لك')
 return [label(games[6]),'<h2>'+status+' · '+count+'</h2>'+
  (united?actions(btn(L('New war','حرب جديدة'),'newwar','primary')):
   para(L('Held provinces supply every battle. Win to add the tribute shown. Defeat costs the last province taken.','تمنحك كل مقاطعة تفتحها المورد الموضّح في بداية كل معركة لاحقة. عند الهزيمة تخسر آخر مقاطعة فتحتها.'))+startingBonus())+
  '<div class="choices provinces">'+provinces+'</div>'+actions(btn('Back','new'))]
}
function gamePanel(d){
 let n=g.config?.mission||0,select=selectedMission
 switch(d){
 case 'volume':return [L('Settings','الإعدادات'),
  lineRow(L('Language','اللغة'),languageButton())+lineRow(L('Audio','الصوت'),btn(sound?'Sound on':'Sound off','audio',sound?'active':''))+
  lineRow(L('Music','الموسيقى'),actions(btn('−','music:0'),musicVol+'%',btn('+','music:1')))+
  lineRow(L('Effects','المؤثرات'),actions(btn('−','effects:0'),effectVol+'%',btn('+','effects:1')))+actions(btn('Back','back'))]
 case 'honours':{
  const badges=achievements(),earned=badges.filter(a=>a[1]).length
  return [L('Hall of honour','قاعة الشرف'),para(earned+' / 60')+actions(...banners.map((color,i)=>'<button class="action" data-a="banner:'+i+'" '+(earned<i*5?'disabled':'')+' style="background:'+color+'">'+((book.banner||0)===i?'✓':i*5+' ◆')+'</button>'))+
  (book.crowns.length?'<h2>'+L('Coronations','التتويجات')+'</h2>'+para(book.crowns.map(i=>label(coronation[i])).join(' · ')):'')+
  para(L('Unlock a banner every five medals.','تُفتح راية جديدة كل خمسة أوسمة.'))+actions(btn('Back','back'))+
  badges.map(([t,done])=>lineRow(t,done?'<b class="good">◆</b>':'◇')).join('')]
 }
 case 'story':{
  let count=Object.keys(book.stars).length
  let body=panorama(1+chapter*5,label(chapters[chapter]))+actions(...chapters.map((c,j)=>chip(j+1,'chapter:'+j,j===chapter)),btn(L('Doctrines','المذاهب'),'perks'),btn(L('Profiles','الملفات'),'saves'))
  body+='<div class="missions">'+missions.map((m,i)=>!i||chapterOf(i)!==chapter?'':'<button class="mission" '+(isLocked(i)?'disabled':'')+' data-a="mission:'+i+'"><b>'+String(i).padStart(2,'0')+'</b><span>'+label(m)+'</span><em>'+(isLocked(i)?'—':'★'.repeat(book.stars[i]||0)+'☆'.repeat(3-(book.stars[i]||0)))+'</em></button>').join('')+'</div>'
  const pending=[9,19].find(i=>book.stars[i]&&book.choices[i]===undefined)
  if(pending)body+=decision(pending)
  if(count===24)body+=actions(btn(L('Coronation','التتويج'),'ending','primary'),btn(L('New Game +','لعبة جديدة +'),'cycle'))
  return [L('Story campaign','حملة القصة'),'<div class="storyCount">'+L('Chapter ','الفصل ')+(chapter+1)+' · '+totalStars()+' / 72 ★</div>'+body+actions(btn(L('Hall of honour','قاعة الشرف'),'honours'),btn('Main menu','title'))]
 }
 case 'brief':return [select+' · '+label(missions[select]),dossier(select)+
   (book.cycle?para(L('New Game +','لعبة جديدة +')+' '+book.cycle+' · '+L('Battle difficulty','صعوبة المعركة')+' · '+label(levels[effectiveLevel()])):'')+
   (book.times[select]?para(L('Best time','أفضل وقت')+' · '+clock(book.times[select])):'')+
   actions(btn('Back','back'),btn(label(levels[setup.difficulty]),'difficulty:1'),btn(L('Deploy','انطلق'),'deploy','primary'))+replacement()]
 case 'perks':{
  let left=perkSlots()-book.perks.length
  return [L('Doctrines','المذاهب'),para(L('Win a new mission to earn a point. Equip up to three doctrines.','اربح مهمة جديدة لكسب نقطة. اختر ثلاثة مذاهب على الأكثر.'))+para(L('Available','المتاح')+' · '+Math.max(0,left))+
   perks.map((p,i)=>lineRow('<div>'+label(p)+'<small>'+[L('30 gold, 40 timber, 50 food','٣٠ ذهبًا و٤٠ خشبًا و٥٠ طعامًا'),L('One extra longbow','رامٍ إضافي بقوس طويل'),L('55 stone, 6 steel','٥٥ حجرًا و٦ فولاذ')][i]+'</small></div>',chip(book.perks.includes(i)?'✓':'+','perk:'+i,book.perks.includes(i)))).join('')+actions(btn('Back','back'))]
 }
 case 'cycle':return [L('New Game +','لعبة جديدة +'),para(L('Reset mission stars and decisions? Keep doctrines and endings. Difficulty rises.','هل تعيد النجوم والقرارات إلى البداية؟ تبقى المذاهب والنهايات وترتفع الصعوبة.'))+actions(btn('Back','back'),btn('Begin','newcycle','danger'))]
 case 'ending':return [L('Coronation','التتويج'),endings().map(i=>lineRow(label(coronation[i]),btn('Choose','crown:'+i))).join('')+actions(btn('Back','back'))]
 case 'epilogue':{
  let a=coronation[book.lastCrown]
  return [label(a),panorama(24,label(a))+para(L(a[2],a[3]))+actions(btn('Story campaign','story'),btn('Main menu','title'))]
 }
 case 'new':return [L('Play','العب'),'<div class="choices">'+[['Story campaign','حملة القصة'],...games].map((a,i)=>'<button class="action" data-a="'+(i===0?'story':i===7?'war':'setup:'+(i-1))+'">'+icon([11,13,9,15,1,10,0,7][i],52)+label(a)+'</button>').join('')+'</div>'+actions(btn(L('Saved games','الألعاب المحفوظة'),'saves'),btn(L('Classic rules','القواعد الأصلية'),'classic'),btn('Main menu','title'))]
 case 'war':return warPanel()
 case 'newwar':return [L('Start a new war?','بدء حرب جديدة؟'),
  para(L('You will give up all 12 provinces and their starting bonuses. You keep your honours, story progress and saved battles. Battles from the previous war cannot change the new map.',
  'ستتخلّى عن المقاطعات الاثنتي عشرة ومكافآت البداية. تحتفظ بأوسمتك وتقدّم القصة ومعاركك المحفوظة. لن تغيّر معارك الحرب السابقة الخريطة الجديدة.'))+
  actions(btn('Cancel','back'),btn(L('Start new war','ابدأ حربًا جديدة'),'restartwar','danger'))]
 case 'setup':{
  let {mode,map,lord,difficulty}=setup
  let details=[['Hold every estate for one minute or destroy the rival hall.','احتفظ بالإقطاعيات لدقيقة أو دمّر مقر الخصم.'],['Destroy the rival hall.','دمّر مقر الخصم.'],['Repel ever stronger armies.','صدّ جيوشًا تزداد قوة.'],['Build freely without enemies.','ابنِ بحرية دون أعداء.'],['Breach a fortified castle with a siege army.','اقتحم قلعة محصّنة بجيش حصار.'],objectiveLabels.wealth,['Take the province by destroying its hall.','استولِ على المقاطعة بتدمير مقرّها.']]
  let layout=layouts[map],safe=[3,5].includes(mode),rivals=[0,1].includes(mode)?setup.rivals:1
  let f=geography(map,rivals,layout)
  let tip=[
   ['Three bridges connect the valley. The central ford pays gold.','ثلاثة جسور تربط ضفتي الوادي. تدرّ المخاضة الوسطى ذهبًا.'],
   ['Scout the gaps in the ridges before moving siege engines.','استطلع الممرات بين التلال قبل تحريك آلات الحصار.'],
   ['The bay blocks the north. Watch the pass below the sandbanks.','يسدّ الخليج الطريق شمالًا. راقب الممر جنوب الشاطئ.'],
   ['Seize the island estates and guard both sets of bridges.','استولِ على إقطاعيات الجزيرة واحمِ جسور الضفتين.']
  ][layout]
  let mapTitle=label(regions[map]),kind=label(layoutNames[layout])
  const surveyPanel='<section class="survey"><h2>'+mapTitle+'</h2><canvas id="survey" width="784" height="448" role="img" aria-label="'+kind+'"></canvas>'+
   '<div class="key"><span>'+L('Your hall','مقرّك')+'</span>'+(safe?'':'<span>'+L('Enemy','العدو')+'</span>')+'<span>'+L('Estates','الإقطاعيات')+'</span></div>'+
   '<strong>'+kind+' · <bdi dir="ltr">'+f.w+' × '+f.h+'</bdi></strong>'+para(label(tip))+'</section>'
  return [label(games[mode]),'<div class="briefing">'+surveyPanel+'<section class="options">'+para(label(details[mode]))+
   (mode===6?startingBonus():btn(L('Change battlefield','تغيير الميدان'),'maps','changeMap'))+
   (!safe?lineRow(L('Fog of war','ضباب الحرب'),chip(setup.fog?L('On','مفعّل'):L('Off','مغلق'),'fog',setup.fog))+([0,1].includes(mode)?lineRow(L('Allied opponents','الخصوم المتحالفون'),btn(rivals,'rivals')):'')+lineRow(L('Opponent','الخصم'),btn(label(lords[lord]),'lord'))+lineRow(L('Difficulty','الصعوبة'),btn(label(levels[difficulty]),'difficulty:0')):'')+
   actions(btn('Back',mode===6?'war':'new'),btn('Begin','launch','primary'))+(g.started&&!g.end?replacement():'')+'</section></div>']
 }
 case 'maps':return [L('Battlefield','الميدان'),'<div class="territories">'+layoutNames.map((style,j)=>'<section><h2>'+label(style)+'</h2>'+regions.map((r,i)=>layouts[i]===j?chip(label(r),'region:'+i,i===setup.map):'').join('')+'</section>').join('')+'</div>'+actions(btn('Back','setup:'+setup.mode))]
 case 'saves':return [L('Saved games','الألعاب المحفوظة'),saveMenu()]
 case 'write':return [L('Replace save?','استبدال الحفظ؟'),actions(btn('Back','back'),btn(L('Replace','استبدال'),'overwrite:'+slotId,'danger'))]
 case 'quests':if(g.config){
  let opt=n?missions[n].slice(6).map(id=>lineRow('☆',goalText(id))).join(''):''
  return [titleOf(g),para(g.goal?goalText(g.goal):tr(modes[3][1]))+opt+(n?para(L(missions[n][2],missions[n][3])):'')+
  (g.wagon?para(L('Keep troops inside the gold ring. Escort assigns selected troops or up to three idle soldiers. Stop releases them.',
  'أبقِ جنودًا داخل الدائرة الذهبية. تُسند المرافقة إلى الجنود المحدّدين أو ثلاثة متفرغين على الأكثر. ينهي أمر التوقف المرافقة.'))+
  actions(btn(L('Find wagon','موقع العربة'),'wagon'),btn(L('Escort wagon','مرافقة العربة'),'convoy','primary')):'')+
  lineRow(L('Next decree','المرسوم التالي'),tr(rules[g.tasks]||'Complete'))+actions(btn('Construction','build'),btn('Estates','estates'),btn('How to play','help'))]
 }break
 case 'end':if(g.config){
  result()
  let won=g.end==='Victory'
  let body=(n?panorama(n,titleOf(g)):'<div class="vista"><strong>'+titleOf(g)+'</strong></div>')+
  para((g.stars?'★'.repeat(g.stars)+'☆'.repeat(3-g.stars)+' · ':'')+clock(g.t)+' · '+g.kills+' '+L('enemies defeated','عدو مهزوم')+' · '+g.wave+' '+L('waves','موجات'))+
  (n?missions[n].slice(5).map(id=>lineRow(progress(g,id).done?'✓':'◇',goalText(id))).join(''):'')
  if(won&&[9,19].includes(n)&&book.choices[n]===undefined)body+=decision(n)
  else if(n&&won)body+=actions(btn(n===24?L('Coronation','التتويج'):L('Next mission','المهمة التالية'),n===24?'ending':'mission:'+(n+1),'primary'),btn(L('Doctrines','المذاهب'),'perks'))
  if(g.config.mode===6){
   if(!currentWar(g.config))body+=para(L('Previous war. Your current provinces are unchanged.','معركة من حرب سابقة. لم تتغيّر مقاطعاتك الحالية.'))
   body+=actions(btn(label(games[6]),'war','primary'))
  }
  if(g.config.mode===2)body+=para(L('Record','الرقم القياسي')+' · '+book.records.survival)
  body+=actions(g.config.mode===6?'':btn('Play again','replay'),btn('Main menu','title'))
  return [won?L('Victory','النصر'):L('Defeat','الهزيمة'),body,false]
 }break
 }
}
function replacement(){return para(L('Starting replaces the current match. Manual saves are kept.','تستبدل البداية المعركة الحالية. يبقى الحفظ اليدوي.'))}
function hallAction(a,i){
 switch(a){
  case 'music':case 'effects':{
   let vol=clamp((a==='music'?musicVol:effectVol)+(i?10:-10),0,100)
   if(a==='music')musicVol=vol;else effectVol=vol
   let gain=a==='music'?musicGain:effectGain
   if(gain)gain.gain.value=vol/100
   storePref('hart.'+a,vol);show('volume');break
  }
  case 'banner':if(achievements().filter(a=>a[1]).length>=5*i){book.banner=i;saveBook();render();show('honours')}break
  case 'chapter':chapter=i;show('story');break
  case 'mission':if(!isLocked(i)){selectedMission=i;chapter=chapterOf(i);show('brief')}break
  case 'deploy':{
   let n=selectedMission
   if(isLocked(n))break
   startConfig({mode:1,mission:n,map:missions[n][4],difficulty:effectiveLevel(),lord:n>=22?7:[2,0,1,3,5,6,4,7][(n-1)%8],perks:[...book.perks],choices:{...book.choices}});break
  }
  case 'vow':{
   let j=Math.floor(i/10)
   if(book.stars[j]&&book.choices[j]===undefined)book.choices[j]=i%10
   saveBook();hallAction('mission',j+1);break
  }
  case 'perk':{
   if(book.perks.includes(i))book.perks=book.perks.filter(k=>k!==i)
   else if(book.perks.length<perkSlots())book.perks.push(i)
   saveBook();show('perks');break
  }
  case 'crown':if(book.stars[24]&&endings().includes(i)){
   if(!book.crowns.includes(i))book.crowns.push(i)
   book.lastCrown=i;saveBook();show('epilogue')
  }break
  case 'newcycle':book.stars={};book.choices={};book.times={};book.cycle++;chapter=0;saveBook();show('story');break
  case 'setup':setup.mode=i;show('setup');break
  case 'fog':setup.fog=!setup.fog;show('setup');break
  case 'rivals':setup.rivals=setup.rivals%3+1;show('setup');break
  case 'lord':setup.lord=(setup.lord+1)%8;show('setup');break
  case 'difficulty':setup.difficulty=(setup.difficulty+1)%5;show(i?'brief':'setup');break
  case 'region':setup.map=i;show('setup');break
  case 'newwar':
   if(dialog==='war'&&kingdomUnited())show('newwar')
   break
  case 'restartwar':
   if(dialog!=='newwar'||!kingdomUnited())break
   if(!restartWar()){
    notice(L('Could not save. Your provinces are unchanged. Free space and try again.','تعذّر الحفظ. لم تتغيّر مقاطعاتك. وفّر مساحة ثم أعد المحاولة.'))
    break
   }
   show('war')
   break
  case 'province':
   if(!Number.isInteger(i)||i<0||i>=provinceCount||book.land.includes(i))break
   setup.mode=6;setup.map=i;setup.lord=i%8;show('setup');break
  case 'launch':{
   let cfg={...setup,rivals:[0,1].includes(setup.mode)?setup.rivals:1}
   if(cfg.mode===6){
    cfg.tribute=warTribute()
    cfg.warId=book.warId??0
   }
   startConfig(cfg);break
  }
  case 'replay':startConfig(g.config);break
  case 'profile':
   if(i!==profile){
    if(!save()||!storePref('hart.profile',i)){notice('Local save unavailable');break}
    profile=i;reserveSpace();book=progressBook();chapter=chapterOf(Math.min(24,Object.keys(book.stars).length+1));changeRealm(restore())
    show('title')
   }
   break
  case 'loadslot':{
   let state=decodeState(readData(profileKey()+'slot'+i,null))
   if(state)changeRealm(state);else notice('Local save unavailable')
   break
  }
  case 'writeslot':if(readPref(profileKey()+'slot'+i)){slotId=i;show('write');break}
  case 'overwrite':
   saveSlot(i)
   show('saves');break
  default:return false
 }
 return true
}
