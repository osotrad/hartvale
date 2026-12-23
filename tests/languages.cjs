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
 await tap('filter:1')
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
  for(let d of ['help','menu','new','classic','army','orders','store','council','quests','raid','estates','trade','world','saves','perks','war','maps','boon','setup','story','brief']){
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
  assert(await val('document.querySelectorAll(".ranks button").length===types.length'))
  await tap('filter:22')
  assert(await val('picked.size===1&&chosen()[0].kind===22'))
  await tap('filter:-1')
  assert(await val('picked.size===g.soldiers.length'))
 }
 await val('g.unit(0,1050,1300);filterCompany(0)')
 assert(await val('picked.size===2'))
 assert.deepEqual(err,[]);assert.deepEqual(missing,[])
 console.log('Both languages, campaign victory, profile isolation, manual save, progression and province capture passed')
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
