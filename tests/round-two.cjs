// Independent round-two fixtures. Keep UI-specific checks in menus/languages.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const match=(options={})=>R.setupBattle({mode:0,map:0,difficulty:2,lord:1,...options})
const reload=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
const place=(u,p,x=0)=>Object.assign(u,{x:p.x+x,y:p.y})
// NEW-01. No protected crossing, with a real market and a paid treaty.
for(let difficulty=0;difficulty<5;difficulty++)for(const early of [true,false]){
 let g=match({mission:8,map:R.missions[8][4],lord:7,mode:1,difficulty})
 assert(g.build(7,{x:717,y:1083}))
 for(let i=0;i<240&&!g.count(7);i++)g.tick(.05)
 assert(g.count(7)&&g.signTruce())
 assert.equal(R.escortWagon(g).length,3)
 const start={...g.wagon}
 for(let i=0;i<(early?200:1199);i++){
  if(i===90)g=reload(g)
  g.tick(.05)
  assert.equal(R.dist(start,g.wagon),0)
  assert.equal(g.wagon.hp,160)
  assert.equal(R.convoyStatus(g),'peace')
  assert(!g.end)
 }
 if(early)g.endTruce()
 for(let i=0;i<120&&!R.dist(start,g.wagon);i++)g.tick(.05)
 assert(R.dist(start,g.wagon)>0)
}
// NEW-03. A passing crowd must not push a posted archer in either loop order.
for(const reverse of [true,false]){
 const g=match(),fort=g.add(9,1320,1280),a=g.unit(1,1270,1280)
 g.issue(a,{x:a.x,y:a.y,cmd:'move',post:fort.id})
 for(let i=0;i<20;i++)g.unit(0,1264-i%4,1276+i%8)
 if(reverse)g.u.reverse()
 for(let i=0;i<60;i++)g.fight(.05)
 assert.equal(a.garrison,fort.id)
 assert.deepEqual([a.x,a.y],[1270,1280])
}
// NEW-05. A preview can use visible information only. Commit never
// bypasses actual unit or building collision tests.
{
 const g=match({fog:true}),p={x:717,y:1083}
 assert(g.preview(7,p))
 const enemy=g.unit(0,p.x,p.y,true)
 const stock=g.stock.slice()
 for(const obj of [enemy,g.add(1,p.x,p.y,true)]){
  if(obj!==enemy)place(enemy,g.foe)
  obj.exposed=false
  assert(g.preview(7,p))
  assert(!g.build(7,p))
  assert.deepEqual(g.stock,stock)
  obj.exposed=true
  assert(!g.preview(7,p))
 }
}
// NEW-06. A hidden defense must not influence the choice of lane.
for(const k of [9,15,29,30,41,46]){
 const g=match({fog:true}),p=g.estates[0],before=g.danger(0)
 const fort=g.add(k,p.x,p.y)
 assert.equal(g.danger(0),before)
 fort.exposed=true
 assert.equal(g.danger(0),before+3)
}
// NEW-08. Step across a grid edge into a blocking structure using the
// movement path, then compare damage and projectile with a direct strike.
for(const k of [0,2,19])for(const boon of [false,true]){
 const g=match(),u=g.unit(k,1199.9,1290),wall=g.add(15,1250,1290,true)
 const m=R.nav(g,false).slice(),dest={x:1300,y:1290}
 m[R.cell(1199,1290)]=0;m[R.cell(1201,1290)]=wall.id+1
 u.plan={rev:g.rev,goal:R.cell(dest.x,dest.y)};u.path=[dest]
 if(boon)g.boons.push(1)
 const expected=({0:16,2:92,19:185})[k]*(boon?1.3:1)
 g.walkTo(u,dest,m,.05)
 assert(Math.abs(wall.max-wall.hp-expected)<1e-6,'obstacle damage '+k)
 assert.equal(g.fx.at(-1).type,k?'rock':'cut')
}
// NEW-09. Classic Last Stand lacks a scenario goal.
{
 R.selectRegion()
 const g=new R.Realm(2)
 g.unit(2,1600,1280,true).raid=true
 g.t=g.next=150;g.wave=2
 g.think()
 assert(g.raiders.length>1)
 assert.equal(g.wave,2)
}
// NEW-10. Patrol on an adjacent line. Check proximity and dismissal.
{
 const g=match(),mill=g.b.find(b=>!b.red&&b.k===2)
 const orchard=g.add(14,564,1510)
 const [guard]=R.patrolLine(g,R.supplyLines(g).find(l=>l.b===orchard),[g.soldiers[0]])
 R.ship(g,mill,1,6)
 const cart=g.carts[0]
 cart.stuck=true;cart.route=[]
 place(g.u.find(u=>u.red),cart);place(guard,cart)
 assert.notEqual(cart.source,guard.supplyPost)
 R.advanceFreight(g,.05)
 assert.equal(g.carts.length,1)
 place(guard,cart,90)
 R.advanceFreight(g,.05)
 assert.equal(g.carts.length,0)
}
// NEW-11. Read the actual surviving lord's schedule even after reload.
{
 const g=match({rivals:3})
 for(const id of [2,3]){
  g.foe.hp=0;g.fight(.05)
  assert.equal(g.foe.red,id)
  g.t=250;g.next=0
  const h=g.side(id)
  h.next=g.t;h.think=0
  for(let i=0;i<4;i++)g.unit(0,g.foe.x-220,g.foe.y+i*30,id)
  R.planAlly(g,id)
  assert.equal(h.next,390)
  assert.deepEqual(reload(g).nextMuster,{at:390,lane:id===2?0:2})
 }
}
// NEW-12. Reject new focus, assault and queued attacks. Existing orders
// survive the treaty as verified by the original fairness suite.
{
 const g=match(),u=g.soldiers[0]
 g.order([u],{x:1070,y:1180})
 assert(g.signTruce())
 const before=JSON.stringify(u)
 for(const append of [true,false])for(const cmd of ['attack','advance']){
  g.order([u],g.foe,cmd,0,append,g.foe.id)
  g.order([u],g.foe,cmd,0,append)
  assert.equal(JSON.stringify(u),before)
 }
 g.endTruce()
 g.order([u],g.foe,'attack',0,false,g.foe.id)
 assert.equal(u.focus,g.foe.id)
}
console.log('Round two convoy, garrison, fog, defense, breach, Classic, patrol and treaty checks passed')

// Feedback covers public reasons without identifying a hidden obstruction.
{
 const g=match()
 const start={x:717,y:1083}
 assert.equal(g.placementError(16,start,start),'Choose a wall length of 32–380 paces')
 assert.equal(g.placementError(7,start),'')
 const enemy=g.unit(0,start.x,start.y,true)
 assert.equal(g.placementError(7,start),'Choose another site')
 place(enemy,g.foe)
 assert(g.build(7,start))
 assert.equal(g.placementError(7,start),'Choose another site')
}
// Validate display helpers without relying on a browser's locale defaults.
{
 const fs=require('node:fs')
 const source=fs.readFileSync('game/locale.js','utf8')+'\n'+fs.readFileSync('game/audio.js','utf8')
 for(const language of ['ar','en']){
  const api=Function('document','navigator','localStorage',source+'\nreturn {musicVol,effectVol,counted}')(
   {documentElement:{}},{language},{getItem:k=>({'hart.music':'NaN','hart.effects':'110'})[k]})
  assert.equal(api.musicVol,60)
  assert.equal(api.effectVol,100)
  const ar=language==='ar'
  assert.equal(api.counted(1,'wave'),ar?'موجة واحدة':'1 wave')
  assert.equal(api.counted(2,'soldier'),ar?'جنديان':'2 soldiers')
  assert.equal(api.counted(3,'site'),ar?'3 مواقع':'3 sites')
  assert.equal(api.counted(10,'soldier'),ar?'10 جنود':'10 soldiers')
 }
}

// E4. Run the same number boundaries in both languages and verify a second
// HUD localization pass cannot nest direction markers or split a signed value.
{
 const source=require('node:fs').readFileSync('game/locale.js','utf8')
 const display=Function('document','navigator','localStorage',source+'\nreturn {counted,isolateNumbers,countForms}')
 const get=language=>display({documentElement:{}},{language},{getItem:()=>null})
 const ar=get('ar'),en=get('en')
 const cases=[0,1,2,3,10,11,100]
 assert.deepEqual(cases.map(n=>ar.counted(n,'worker')),['0 عامل','عامل واحد','عاملان','3 عمّال','10 عمّال','11 عاملًا','100 عامل'])
 assert.equal(ar.counted(2,'barracks'),'ثكنتان')
 assert.equal(ar.counted(1,'barracks'),'ثكنة واحدة')
 assert.equal(ar.counted(2,'enemy'),'عدوّان')
 assert.equal(en.counted(1,'raider'),'1 raider')
 assert.equal(en.counted(2,'raider'),'2 raiders')
 for(const kind of Object.keys(ar.countForms))for(const n of cases){
  assert(!/[a-z]/i.test(ar.counted(n,kind)))
  assert(en.counted(n,kind).startsWith(n+' '))
 }
 const values=['+20','-4','-7.5%','64%','3 / 12','2:09','32–380']
 const expected=values.map(v=>'\u2066'+v+'\u2069').join(' · ')
 assert.equal(ar.isolateNumbers(values.join(' · ')),expected)
 assert.equal(ar.isolateNumbers(expected),expected)
 assert.equal(ar.isolateNumbers('4.5 ث'),'4.5 ث')
 console.log('E4 count boundaries and repeated RTL number isolation passed')
}

// Damage observers must not change cost, cooldown, radius or non-lethality.
{
 const g=match(),p={x:1500,y:100},hits=[]
 g.stock[7]=15
 const foes=[0,110,111,10,20].map(dx=>g.unit(0,p.x+dx,p.y,true))
 foes[0].hp=10;foes[3].hp=1;foes[4].hp=0
 const friend=g.unit(0,p.x,p.y)
 assert(g.barrage(p,u=>hits.push(u.id)))
 assert.deepEqual(hits,[foes[0].id,foes[1].id])
 assert.deepEqual(foes.map(u=>u.hp),[1,Math.max(1,foes[1].max-70),foes[2].max,1,0])
 assert.equal(friend.hp,friend.max)
 assert.equal(g.stock[7],0)
 assert.equal(g.volley,g.t+35)
 assert(!g.barrage(p,()=>assert.fail('cooldown')))
}
