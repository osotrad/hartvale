const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const page=await browser.newPage({viewport:{width:915,height:412},hasTouch:true,isMobile:true,locale:'en-GB'})
  page.setDefaultTimeout(10000)
  const errors=[]
  page.on('pageerror',e=>{console.error(e.message);errors.push(e)})
  await page.route('https://hartvale.test/**',r=>r.fulfill({path:process.env.BUNDLE?'dist/Hartvale.html':(process.env.APK?'work/apk/assets/':'game/')+new URL(r.request().url()).pathname.slice(1)}))
  const val=x=>page.evaluate(x),tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
  const shot=async n=>{await val('document.fonts.ready');await page.screenshot({path:'work/'+n+'.png'})}
  const ready=()=>page.waitForFunction(()=>document.getElementById('loading').hidden)
  await page.goto('https://hartvale.test/index.html');await ready()
  for(const ar of [false,true]){
   if(ar)await tap('language')
   await shot(ar?'court-ar':'court')
   await tap('help');await tap('close')
   assert(await val("dialog==='title'&&!g.started"))
   await tap('volume');await page.keyboard.press('Escape')
   assert.equal(await val('dialog'),'title')
   await tap('story')
   for(const [width,height] of [[844,390],[390,844],[768,1024],[1280,712],[640,360],[568,320],[621,900],[700,1000],[639,360],[1536,691],[915,412]]){
    await page.setViewportSize({width,height})
    await val('layout();document.fonts.ready')
    const issues=await val(()=>{
     const issues=[]
     const rect=sel=>document.querySelector(sel).getBoundingClientRect()
     const h=rect('header h1'),x=rect('header button')
     if(Math.min(h.right,x.right)>Math.max(h.left,x.left))issues.push('title overlaps close')
     show('saves')
     const p=$('panel')
     p.scrollTop=p.scrollHeight
     if(rect('#panel [data-a=title]').bottom>p.getBoundingClientRect().bottom+1)issues.push('unreachable footer')
     if(p.querySelectorAll('.slots section').length!==13)issues.push('missing slots')
     closePanel();selectUnits([]);hud()
     function hit(b){
      const r=b.getBoundingClientRect()
      if(r.width<43.99||r.height<43.99)issues.push(['small',b.dataset.a,r.width,r.height])
      if(b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1)issues.push(['overflow',b.dataset.a,b.scrollWidth,b.clientWidth,b.scrollHeight,b.clientHeight])
      for(const dx of [.15,.5,.85]){
       const target=document.elementFromPoint(r.x+dx*r.width,r.y+r.height/2)
       if(!b.contains(target))issues.push([b.dataset.a||'map',dx,target?.id||target?.dataset.a])
      }
     }
     for(const name of ['dock','squad']){
      if(name==='squad')selectUnits(g.soldiers)
      const bar=rect('#'+name)
      const buttons=[...$(name).querySelectorAll('button')].filter(b=>b.offsetWidth)
      if(buttons.length!==(name==='dock'?5:6))issues.push(['count',name,buttons.length])
      if(bar.height>72||innerWidth>innerHeight&&innerWidth>=568&&bar.width>innerWidth*.55)issues.push(['size',name,bar.width,bar.height])
      for(const b of buttons)hit(b)
     }
     toggleOrders(true)
     const buttons=[...document.querySelectorAll('.ordersRow button,#map b')]
     if(buttons.length!==12)issues.push('missing command')
     for(const b of buttons)hit(b)
     for(const row of document.querySelectorAll('.ordersRow')){
      if(row.scrollWidth>row.clientWidth+1)issues.push('command overflow')
     }
     toggleOrders(false)
     for(const id of ['raid','task']){
      setBadge(id,false)
      hit($(id))
      if($(id).getBoundingClientRect().width>59||!$(id).ariaLabel)issues.push('badge '+id)
     }
     return issues
    })
    assert.deepEqual(issues,[],(ar?'Arabic':'English')+' '+width+' '+JSON.stringify(issues))
    await val("show('title');show('story')")
   }
   await tap('close')
   assert.equal(await val('dialog'),'title')
   await page.setViewportSize({width:915,height:412})
  }
  await tap('close')
  await val("window.tapped=[];document.addEventListener('click',e=>{const a=e.target.closest('.ordersRow button');if(a)tapped.push(a.dataset.a)},true)")
  const commands=['center','advance','hold','stop','extras','form','patrol','shift','face','retreat','extras','clear']
  for(const cmd of commands)await tap(cmd)
  assert.deepEqual(await val('tapped'),commands)
  assert(await val('!picked.size&&!extraOrders'))
  await val("selectUnits(g.soldiers)")
  await tap('extras')
  assert(await val("selectUnits(g.soldiers);!extraOrders&&$('extraOrders').hidden"))
  await tap('extras');await page.keyboard.press('Escape')
  assert(await val("!extraOrders&&chosen().length===3&&!dialog"))
  await tap('clear')
  await tap('menu');await shot('pause-ar')
  await tap('saves');await tap('writeslot:9');await tap('writeslot:9')
  assert.equal(await val('dialog'),'write')
  await tap('back');assert.equal(await val('dialog'),'saves')
  await val('window.back()');assert.equal(await val('dialog'),'menu')
  await tap('volume');await tap('language')
  assert(await val("!arabic&&dialog==='volume'"))
  await tap('back');await shot('pause')
  await tap('saves');await shot('slots')
  await val("localStorage.setItem(profileKey()+'slot1',JSON.stringify({...g,config:{map:99}}));show('saves')")
  assert.equal(await page.locator('[data-a="loadslot:1"]').count(),0)
  assert(await val("$('panel').innerText.includes('Damaged save')"))
  await tap('close');await tap('language')
  assert(await val(`g.record('Building orchard');show('raid');!/[a-z]/i.test($('panel').innerText)`))
  assert(await val(`
   book.stars={1:3,2:3,3:3};book.perks=[0,1,2];action('newcycle');action('perk:0');action('perk:0')
   book.perks.length===3&&book.cycle===1&&[0,1,2,3,4].every(i=>{setup.difficulty=i;return effectiveLevel()===Math.min(4,i+1)})`))
  assert(await val(`
   let members=g.soldiers;selectUnits([members[0],members[2]]);filterCompany(1);selectUnits([members[1]],true)
   const retained=company().length===3;filterCompany(1);g.u=g.u.filter(u=>u!==members[2]);updateSquad()
   retained&&activeKind===-1&&chosen().length===2`))
  // Fill only this isolated browser context. Use up the reserve, force a
  // second failure, retry, then check the saved book after a full reload.
  assert(await val(()=>{
   let count=0
   function fill(){
    for(let i=17;i>=0;i--){
     const filler='X'.repeat(2**i)
     try{while(count<1e7){localStorage.setItem('fill'+count,filler);count+=filler.length}}catch{}
    }
   }
   show('menu');save();fill();book.stars[1]=3;book.times[1]=123.125
   if(!saveBook()||readData(profileKey()+'book').stars[1]!==3||readPref(reserveKey()))throw Error('Campaign reserve failed')
   fill();for(let n=2;n<=24;n++)book.stars[n]=2
   const failed=!saveBook()&&!$('saveStatus').hidden
   for(const k of Object.keys(localStorage))if(k.startsWith('fill'))localStorage.removeItem(k)
   return failed
  }))
  await tap('retry');assert(await val("!unsaved()&&$('saveStatus').hidden"))
  await page.reload();await ready()
  assert(await val("book.stars[2]===2&&book.perks.length===3&&arabic&&dialog==='menu'"))
  await val("startConfig({map:0,mode:0,rivals:3,difficulty:2,lord:1,fog:true})")
  for(const [seen,known] of [[false,false],[true,true],[false,true]]){
   await page.evaluate(([seen,known])=>{
    g.foe.exposed=seen;g.foe.discovered=known;show('orders')
   },[seen,known])
   assert.equal(await page.locator('#panel [data-a=assault]').count(),Number(seen))
   await val("show('world')")
   assert.equal(await page.locator('#panel [data-a=rival]').count(),Number(known))
  }
  await val("g.config.fog=false;show('world')")
  assert.equal(await page.locator('.mapLegend span').count(),3)
  assert(await val("arabic&&$('panel').scrollWidth<=$('panel').clientWidth+1"))
  assert(await val(`
   g.config.fog=false;g.seat(true).hp=0;show('raid')
   $('panel').querySelector('h1').innerText.includes(label(lords[g.side(2).lord]))`))
  // NEW-02. Only the pending snapshot can be discarded. A retry should
  // write the original manual save even if normal play has resumed.
  await val(`show('saves');g.t=101;saveSlot(8)
   window.oldSlot=readPref(profileKey()+'slot8')
   window.oldSet=Storage.prototype.setItem
   Storage.prototype.setItem=function(k,v){
    if(k===profileKey()+'slot8')throw new DOMException('Quota','QuotaExceededError')
    return oldSet.call(this,k,v)
   }
   g.t=102;saveSlot(8);show('saves')`)
  assert(await val("pendingSlot.i===8&&!save()"))
  await tap('profile:2')
  assert(await val("profile===1&&pendingSlot.i===8"))
  await tap('cancelwrite:8');await tap('back')
  assert(await val("dialog==='saves'&&!!pendingSlot"))
  await tap('cancelwrite:8');await tap('discardwrite:8')
  assert(await val("dialog==='saves'&&!pendingSlot&&readPref(profileKey()+'slot8')===oldSlot&&g.t===102"))
  assert(await val(`saveSlot(8);g.t=103;Storage.prototype.setItem=oldSet
   save()&&!pendingSlot&&readData(profileKey()+'slot8').t===102&&readData(profileKey()+'current').t===103`))
  await require('./mobile-feedback.cjs')(page)
  await require('./council.cjs')(page)
  // Fold both cards in field time, then reopen only the tapped one.
  await val("startConfig({mode:0,map:0,lord:0,difficulty:2});selectUnits(g.soldiers);speed=3")
  assert(await val("badgeTime.task>0&&badgeTime.raid>0"))
  await tap('menu')
  const paused=await val('badgeTime.task')
  await page.waitForTimeout(400)
  assert.equal(await val('badgeTime.task'),paused)
  await tap('close')
  await page.waitForFunction(()=>['task','raid'].every(id=>$(id).ariaExpanded==='false'),null,{timeout:16000})
  await shot('compact-ar')
  await tap('quests')
  assert(await val("!dialog&&$('task').ariaExpanded==='true'&&$('raid').ariaExpanded==='false'"))
  await tap('quests')
  assert.equal(await val('dialog'),'quests')
  await tap('close');await tap('raid')
  assert(await val("!dialog&&$('raid').ariaExpanded==='true'&&picked.size===3"))
  await tap('raid')
  assert.equal(await val('dialog'),'raid')
  await tap('close')
  assert(await val(`tickBadges(5);hud()
   $('raid').ariaExpanded==='false'&&$('task').ariaExpanded==='false'&&chosen().length===3`))
  assert(await val(`g.config.fog=true
   const raider=g.u.find(u=>u.red)
   raider.raid=true;raider.exposed=false;hud()
   const hidden=!$('raid').classList.contains('warning')
   raider.exposed=true;hud()
   hidden&&$('raid').classList.contains('warning')`))
  console.log('Timed field badges, pause, single-card reveal, reports, selection and fog passed')
  await require("./round-three-ui.cjs")(page)
  assert.deepEqual(errors,[])
  console.log('English and Arabic menu navigation, eleven viewports, touch commands, doctrine slots and storage recovery passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
