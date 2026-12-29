const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
 let page=await browser.newPage({viewport:{width:915,height:440},hasTouch:true,isMobile:true,locale:'en-US'})
 let err=[]
 page.on('pageerror',e=>{err.push(String(e));console.error(e.message)})
 await page.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BUNDLE?'dist/Hartvale.html':(process.env.APK?'work/apk/assets/':'game/')+new URL(r.request().url()).pathname.slice(1)}))
 const val=v=>page.evaluate(v),tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap({timeout:4000})
 const shot=async name=>{await page.evaluate(()=>document.fonts.ready);await page.screenshot({path:'work/'+name+'.png'})}
 await page.goto('https://hartvale.test/index.html')
 await page.waitForFunction(()=>document.getElementById('loading').hidden)
 await shot('welcome')
 await tap('language')
 assert(await val("arabic&&document.documentElement.dir==='rtl'"))
 await shot('welcome-ar')
 await tap('story');await shot('chapters-ar')
 await tap('mission:1');await shot('brief-ar');await tap('deploy')
 await shot('match-ar')
 await page.keyboard.press('Control+a')
 await tap('extras');await tap('filter:1')
 assert(await val('chosen().length>0&&chosen().every(u=>u.kind===1)'))
 assert.equal(await val('document.querySelector("[data-a=retreat]").ariaLabel'),'الانسحاب إلى القلعة')
 assert(!/[a-z]{2,}/i.test(await val('$("squad").innerText')))
 await shot('company-ar')
 await tap('filter:-1')
 assert(await val('picked.size===g.soldiers.length'))
 await tap('clear')
 await tap('build');await tap('tab:3');await shot('guild-ar')
 let missing=await val(`(()=>{
  let log=[]
  function audit(){
   for(let line of $('panel').innerText.split('\\n')){
    if(/[a-z]{2,}/i.test(line)&&!/(Shift|Ctrl|English|Space)/.test(line))log.push(dialog+' '+line)
   }
  }
  for(let d of ['help','menu','new','classic','army','orders','store','supplies','council','quests','raid','estates','trade','world','saves','perks','war','maps','boon','setup','story','brief']){
   show(d);audit()
  }
  for(tab=0;tab<=6;tab++){show('build');audit();recruitPage=tab%5;show('army');audit()}
  for(let k=0;k<names.length;k++){
    if(k===13)continue
    selection={red:false,k,hp:50,max:100,lv:1,active:true}
    show('building');audit()
  }
  closePanel()
  return [...new Set(log)]
 })()`)
 console.log('Untranslated',missing)
 await tap('menu');await tap('saves');await tap('writeslot:0')
 await tap('profile:2');await tap('new');await tap('setup:4');await tap('launch')
 assert(await val('g.goal==="siege"'))
 await tap('menu');await tap('saves');await tap('profile:1')
 await tap('new');await tap('saves');await tap('loadslot:0')
 assert(await val('g.config.mission===1'))
 await tap('menu');await tap('language')
 assert(await val("!arabic&&document.documentElement.dir==='ltr'&&g.config.mission===1"))
 await tap('close')
 await val(`for(let j=0;j<3;j++){g.add(1,1000,1480+j*100);g.add(14,1100,1480+j*100)};for(let i=0;i<3200;i++)g.tick(.05)`)
 await page.waitForFunction(()=>dialog==='end',{},{timeout:3000})
 await shot('victory')
 await tap('mission:2');await tap('deploy')
 await page.reload();await page.waitForFunction(()=>document.getElementById('loading').hidden)
 assert(await val("g.config.mission===2&&book.stars[1]>=1&&!arabic"))
 await tap('new');await tap('war');await tap('province:9');await tap('launch')
 assert(await val('g.config.mode===6&&regionId===9'))
 await val("g.hit(g.soldiers[0],g.foe,5000,0,1)")
 await page.waitForFunction(()=>dialog==='end')
 assert.deepEqual(await val('book.land'),[9])
 // A complete roster must scroll in both directions without changing membership.
 await val('changeRealm(new Realm(3));for(let k=2;k<types.length;k++)g.unit(k,900+k*24,1180);selectUnits(g.soldiers)')
 for(let ar of [false,true]){
  if(ar){await tap('menu');await tap('language');await tap('close')}
  // Classic pays goods directly and has no crime. Check the visible cards
  // and the matching details in both languages.
  const detailsByKind=await val(`[32,37,45,46,22,35,38,28,47].map(k=>{
   tab=k===22?3:k===35||k===37?5:k===38?6:4
   show('build')
   const card=$('panel').querySelector('[data-a="pick:'+k+'"] small').innerText
   selection={k,red:false,hp:170,max:170,lv:1,active:true}
   show('building')
   const info=$('panel').innerText
   closePanel()
   return [card,info]
  })`)
  const terms=ar?['الكلاسيكي','الكلاسيكي','الكلاسيكي','الكلاسيكي','4 وحدات','3 وحدات','5 قطع','230','420']:
   ['Classic','Classic','Classic','Classic','4 steel','3 steel','5 gold','230','420']
  for(const [i,pair] of detailsByKind.entries())for(const label of pair)assert(label.includes(terms[i]),label)
  for(const i of [0,1,2,7,8]){
   const info=detailsByKind[i][1]
   assert(info.includes(ar?'120 نقطة لمتانة المبنى فقط':'120 building health only'),info)
  }
  // Check the actual bilingual card values against what training charges.
  await val("action('army')");await tap('page:4')
  const cards=await val(`[...$('panel').querySelectorAll('[data-a^="train:"]')].map(card=>{
   const kind=Number(card.dataset.a.split(':')[1])
   const amounts=[...card.querySelectorAll('.price > span')].map(n=>Number(n.textContent))
   return [kind,amounts,trainCost[kind].filter(Boolean)]
  })`)
  assert.deepEqual(cards.map(c=>c[0]),[2,17,18,19,20,21,22])
  for(const [,shown,charged] of cards)assert.deepEqual(shown,charged)
  assert((await val("$('panel').innerText")).includes(ar?'الإقطاعيات':'estates'))
  await tap('close')
  // Check upgraded stats without introducing new buildings into the match.
  const details=await val(`[9,41].map(k=>{
   selection={k,red:false,hp:370,max:370,lv:3,active:true}
   show('building')
   const text=$('panel').innerText
   closePanel()
   return text
  })`)
  for(const [i,range] of [245,320].entries()){
   assert(details[i].includes((ar?'المدى ':'Range ')+range))
   assert(details[i].includes((ar?'ضرر السهم ':'Arrow damage ')+26))
  }
  assert(await val('document.querySelectorAll(".ranks button").length===types.length'))
  await tap('extras');await tap('filter:22')
  assert(await val('picked.size===1&&chosen()[0].kind===22'))
  await tap('filter:-1')
  assert(await val('picked.size===g.soldiers.length'))
 }
 await val('g.unit(0,1050,1300);filterCompany(0)')
 assert(await val('picked.size===2'))
 await val(`startConfig({map:6,mode:0,lord:2,difficulty:2,fog:true})
 for(let [k,x,y] of [[14,1030,center-195],[3,1090,center+130]])if(!g.build(k,{x,y}))throw Error("Supply site blocked")
 for(let i=0;i<760;i++)g.tick(.05)`)
 assert(await val(`(()=>{
  const bar=$('stock'),item=bar.firstElementChild
  const r=item.getBoundingClientRect()
  hud()
  return item===bar.firstElementChild&&document.elementFromPoint(r.x+r.width/2,r.y+r.height/2)===bar
 })()`))
 await tap('store');await tap('supplies')
 assert(!/[a-z]{2,}/i.test(await val('$("panel").innerText')))
 assert(await val('g.freight.delivered.slice(1).every(n=>n>0)'))
 await page.waitForFunction(()=>getComputedStyle($('toast')).opacity==='0')
 await shot('supplies-ar')
 const site=await val("g.b.find(b=>!b.red&&b.k===14).id")
 await tap('escort:'+site)
 assert(await val('g.showSupply&&chosen().length===2&&chosen().every(u=>u.patrol&&u.supplyPost==='+site+')'))
 await val('for(let i=0;i<240;i++)g.tick(.05)')
 await page.waitForFunction(()=>getComputedStyle($('toast')).opacity==='0')
 await shot('patrol-ar')
 await tap('stop');await tap('clear')
 assert(await val('!g.soldiers.some(u=>u.supplyPost)'))
 await val(`g.carts=[];const b=g.b.find(b=>!b.red&&b.k===2);ship(g,b,1,6)
 const thief=g.u.find(u=>u.red);Object.assign(thief,{x:g.carts[0].x,y:g.carts[0].y})
 advanceFreight(g,.05);Object.assign(thief,thief.home)`)
 await page.keyboard.press('l')
 assert(await val("g.freight.lost[1]===6&&$('panel').innerText.includes('لكمين')"))
 assert(!/[a-z]{2,}/i.test(await val('$("panel").innerText')))
 await tap('incident:0')
 assert(await val('!dialog&&dist(cam,g.freight.events[0])<150'))
 await tap('menu');await tap('language');await tap('close')
 await page.keyboard.press('l');await shot('supplies-en')
 await tap('routes')
 assert(await val('!dialog&&!g.showSupply'))
 await page.keyboard.press('Control+a');await page.keyboard.press('l');await tap('escort:'+site)
 assert(await val('chosen().length===3&&chosen().every(u=>u.supplyPost==='+site+')'))
 await val("startConfig({map:0,mode:0,rivals:3,difficulty:2,lord:1,fog:false});g.stock[0]=200")
 await tap('raid');await tap('cease')
 assert(await val("g.truce>g.t&&g.stock[0]===125&&$('panel').innerText.includes('670')"))
 await tap('close');await tap('menu');await tap('language');await tap('close');await tap('raid')
 assert(await val("arabic&&$('panel').innerText.includes('إنهاء الهدنة')"))
 await shot('peace-ar')
 await tap('warNow')
 assert(await val("g.truce===0&&g.stock[0]===125&&g.side(2).next>=65"))
 await val('startConfig({mission:8,map:7,mode:1,lord:7,difficulty:2});g.add(7,590,1250)')
 await tap('quests');await shot('convoy-ar')
 assert(await val("$('panel').innerText.includes('مرافقة العربة')"))
 await tap('convoy');await shot('road-ar')
 assert(await val("chosen().length===3&&chosen().every(u=>u.convoy)"))
 await tap('menu');await tap('language');await tap('saves');await tap('writeslot:8')
 await tap('loadslot:8')
 assert(await val("!arabic&&g.wagon.route.length&&g.soldiers.every(u=>u.convoy)"))
 await tap('quests');await tap('wagon')
 assert(await val("!dialog&&dist(cam,g.wagon)<120"))
 await page.keyboard.press('Control+a');await tap('stop')
 assert(await val("g.soldiers.every(u=>!u.convoy)"))
 // Audit 20c. Read real cards and the queue timer while the field stays live.
 for(const ar of [false,true]){
  if(ar){await tap('menu');await tap('language');await tap('close')}
  const result=await val(`(()=>{
   selectRegion()
   changeRealm(new Realm(3))
   const options=[]
   for(tab=0;tab<7;tab++){
    show('build')
    for(const c of $('panel').querySelectorAll('[data-a^="pick:"]'))options.push(Number(c.dataset.a.split(':')[1]))
   }
   const card=(page,kind)=>{
    recruitPage=page
    show('army')
    return $('panel').querySelector('[data-a="train:'+kind+'"] small').innerText.split(' · ').pop()
   }
   const times=[card(2,10)]
   const barracks=g.add(8,1050,1280),stable=g.add(33,1050,1100)
   g.add(34,1050,1460);g.add(36,1250,1280);g.staff()
   times.push(card(2,10),card(1,8),card(4,19),card(3,15))
   g.upgrade(stable)
   times.push(card(2,10))
   g.train(10);hud()
   const active=$('training').textContent
   for(let i=0;i<10;i++)g.produce(.05)
   stable.off=true;g.staff();hud()
   const partial=$('training').textContent
   times.push(card(2,10))
   barracks.off=true;g.staff();hud()
   const paused=$('training').textContent
   closePanel()
   return {times,active,partial,paused,options}
  })()`)
  const sec=ar?' ث':'s'
  assert.deepEqual(result.times,[(ar?'الأساس ':'Base ')+'6'+sec,...[3,3,7.5,5,2,6].map(n=>n+sec)])
  assert(result.active.includes('2'+sec)&&result.partial.includes('4.5'+sec),JSON.stringify(result))
  assert(result.paused.includes(ar?'انتظار':'Waiting'))
  const options=Array.from({length:47},(_,i)=>i+1).filter(i=>i!==12&&i!==13)
  assert.deepEqual(result.options.sort((a,b)=>a-b),options)
 }
 // Isolated legacy profile, no warId or claims. Verify the map and the
 // confirmation flow with the same taps and Back action used by players.
 for(const ar of [false,true]){
  await val(`show('war');if(arabic!==${ar})action('language')
   book.land=Array.from({length:11},(_,i)=>i)
   delete book.claims;delete book.warId
   saveBook();show('war')`)
  const goods=ar?['ذهب','خشب','حجر','طعام']:['Gold','Timber','Stone','Food']
  // Ignore bidi isolation marks around signed numbers in the Arabic UI.
  const tribute=async selector=>(await page.locator(selector+' .tribute').allTextContents()).map(t=>t.replace(/[\u2066\u2069]/g,''))
  const bonuses=await tribute('.provinces')
  assert.deepEqual(bonuses,Array.from({length:12},(_,i)=>'+20 '+goods[i%4]))
  assert.equal(await page.locator('.provinces button:disabled').count(),11)
  assert.equal(await page.locator('[data-a=newwar]').count(),0)
  const total=await tribute('.warBonus')
  assert.deepEqual(total,goods.map((name,i)=>(i===3?'+40 ':'+60 ')+name))
  for(const [width,height] of [[390,844],[640,360],[915,440]]){
   await page.setViewportSize({width,height})
   await val('layout();document.fonts.ready')
   assert(await val(`[$('panel'),...document.querySelectorAll('.provinces button')].every(e=>e.scrollWidth<=e.clientWidth+1&&e.getBoundingClientRect().height>=44)`))
  }
  await tap('province:11')
  assert.deepEqual(await tribute('.warBonus'),total)
  await val("action('launch');show('menu')")
  assert.deepEqual(await val('g.stock.slice(0,4)'),[168,205,92,116])
  await val("g.end='Victory';show('end');save()")
  await tap('war')
  // NEW-04. Return to the invoking battle result without granting it twice.
  const earned=await val('JSON.stringify(book)')
  await tap('back')
  assert.equal(await val('dialog'),'end')
  await tap('war')
  assert.equal(await val('JSON.stringify(book)'),earned)
  assert.equal(await page.locator('.provinces button:disabled').count(),12)
  const completed=await val('readPref(profileKey()+"book")')
  await tap('newwar')
  assert.equal(await val('dialog'),'newwar')
  if(ar)assert(!/[a-z]/i.test(await val('$("panel").innerText')))
  await tap('back')
  assert.equal(await val('dialog'),'war')
  await tap('newwar');await val('window.back()')
  assert.equal(await val('dialog'),'war')
  assert.equal(await val('readPref(profileKey()+"book")'),completed)
  await tap('newwar');await tap('restartwar')
  assert.equal(await page.locator('.provinces button:enabled').count(),12)
  assert(await val('book.warId===1&&!book.land.length&&achievements().slice(-12).every(a=>a[1])'))
  await page.reload();await page.waitForFunction(()=>document.getElementById('loading').hidden&&dialog==='end')
  assert(await val('book.warId===1&&!book.land.length&&book.claims.length===12'))
 }
 // Audit 20d, 21 and 19a. Use isolated completed profiles and real taps.
 for(const ar of [false,true]){
  await val(`show('story');if(arabic!==${ar})action('language')
   book.stars=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,3]))
   book.honours={};book.land=[];book.claims=[];book.crowns=[0,1,2]
   book.perks=[0,1,2];show('honours')`)
  assert.equal(await page.locator('.banners button:enabled').count(),5)
  assert.equal(await page.locator('.crown summary').count(),3)
  await page.locator('.crown summary').first().tap()
  assert(await page.locator('.crown p').first().isVisible())
  if(ar)assert(!/[a-z]{2}/i.test(await val('$("panel").innerText')))
  await tap('banner:4')
  assert.equal(await val('book.banner'),4)
  await val("show('perks')")
  await tap('perk:2');await tap('perk:3')
  assert.deepEqual(await val('book.perks'),[0,1,3])
  for(const n of [11,12,13,23]){
   await val(`startConfig({mission:${n},map:missions[${n}][4],mode:1,difficulty:2,lord:7})
    if(${n}===23){g.wave=1;g.regroupBy=g.t+35;g.next=g.t+100}
    show('quests')`)
   const info=await val('$("panel").innerText')
   if(ar)assert(!/[a-z]{2}/i.test(info),info)
   if(n===11){
    await val("selection=g.b.find(b=>b.k===1);show('remove')")
    assert.equal(await page.locator('#panel [data-a=building]').innerText(),ar?'إبقاء':'Keep')
    await val("show('quests')")
    assert(info.includes('180')&&info.includes('120'),info)
    await tap('build');await tap('tab:1')
    for(const [k,term] of [[14,ar?'3 طعام':'3 food'],[6,ar?'9 طعام':'9 food']]){
     const text=await page.locator('[data-a="pick:'+k+'"] small').innerText()
     assert(text.includes(term),text)
    }
   }
   if(n===12)assert(info.includes('95')&&info.includes('24'),info)
   if(n===13)assert(info.includes(ar?'الآبار المنفصلة':'Separate wells'),info)
   if(n===23){
    await tap('challenge')
    assert((await val("$('toast').textContent")).includes(ar?'تعجيل':'requested'))
    assert(await val('!dialog&&g.next===g.regroupBy&&g.wave===1'))
   }
  }
  // Opening requests use a real tap. Keep the AI turn beyond this UI
  // assertion so a successful muster cannot race the browser.
  await page.evaluate(()=>{
   startConfig({mission:3,map:missions[3][4],mode:1,difficulty:0,lord:1})
   show('quests')
  })
  const call=page.locator('#panel [data-a=challenge]')
  assert((await val("$('panel').innerText")).includes('2:00'))
  assert.equal(await call.count(),0)
  await val("g.t=120;g.thinkAt=180;show('quests')")
  assert((await call.innerText()).includes(ar?'الأولى':'first assault'))
  await call.tap()
  assert(await val('!dialog&&g.next>=120&&g.next<=g.t&&g.calledWave===0&&!g.wave'))
  await val("show('quests')")
  assert.equal(await call.count(),0)
  await val("startConfig({mission:3,map:missions[3][4],mode:1,difficulty:4,lord:1});show('quests')")
  assert.equal(await call.count(),0)
  assert(!(await val("$('panel').innerText")).includes('2:00'))
 }
 // Use the real toast, intelligence panel and fog preview renderer.
 assert(await val(`(()=>{
  startConfig({mode:0,map:0,rivals:3,lord:1,difficulty:2,fog:true})
  show('raid')
  notice('Decree fulfilled · +20 gold  +12 timber  +8 stone')
  if(!$('toast').textContent.includes('\u2066+20\u2069')||
    $('toast').getBoundingClientRect().bottom>$('panel').getBoundingClientRect().top)return false
  g.record('Amber Fields taken by Redspire',g.side(2).lord)
  g.msg=g.report[0].text;announce()
  if(!$('toast').textContent.includes(rivalLabel(2)))return false
  closePanel();mode='place';ghost={x:717,y:1083}
  const draw=oval,rings=[]
  try{
   oval=(x,y,w,h,...args)=>{if(x===ghost.x&&y===ghost.y&&w===h)rings.push(w);draw(x,y,w,h,...args)}
   for(pick of [29,30,41,46])render()
  }finally{oval=draw;cancel()}
  return [265,154,290,110].every(r=>rings.includes(r))
 })()`))
 assert.deepEqual(err,[]);assert.deepEqual(missing,[])
 console.log('Both languages, campaign victory, profile isolation, manual save, progression and province capture passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
