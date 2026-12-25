// Audit 20a. Drive the real menu actions and save code with isolated profiles.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const R=require('./realm.cjs')
const db=new Map()
let writable=true
const load=Function('readPref','storePref','localStorage','R',`
const {Realm,regions,missions,games,setupBattle,selectRegion,names,troopNames,modes}=R
const L=en=>en,chapterOf=()=>0,$=()=>({}),notice=()=>{},render=()=>{}
let g={},dialog='war'
function show(d){dialog=d}
${['records','hall'].map(f=>fs.readFileSync('game/'+f+'.js','utf8')).join('\n')}
startConfig=cfg=>{g=setupBattle(cfg)}
return {get book(){return book},get match(){return g},get dialog(){return dialog},
 show,act:hallAction,saveBook,achievements,warTribute,kingdomUnited,endings,medalCount,packSave,unpackSave,
 restoreBattle(raw){g=decodeState(JSON.parse(unpackSave(raw)))},
 finish(end){g.end=end;result()}}
`)
const open=()=>load((k,d)=>db.get(k)??d,(k,v)=>{
 if(writable)db.set(k,String(v))
 return writable
},{removeItem:k=>db.delete(k)},R)
const land=Array.from({length:12},(_,i)=>i)
const key='hart.3.1.book',other='hart.3.2.book',slot='hart.3.1.slot0'
const start=[108,145,32,76]
function launch(api,i,bonus){
 api.show('war');api.act('province',i)
 assert.equal(api.dialog,'setup')
 api.act('launch')
 assert.equal(api.match.config.map,i)
 assert.deepEqual(api.match.config.tribute,bonus)
 assert.deepEqual(api.match.stock.slice(0,4),start.map((x,j)=>x+bonus[j]))
}
for(const i of land){
 const api=open()
 api.book.land=[i]
 const bonus=[0,0,0,0]
 bonus[i%4]=20
 launch(api,(i+1)%12,bonus)
}
const story={stars:{1:3,9:2},choices:{9:1},honours:{1:3},times:{1:77},crowns:[1],perks:[1],cycle:2,banner:1}
db.set(other,JSON.stringify({land:[7],cycle:5}))
let api=open()
Object.assign(api.book,story,{land:land.slice(0,11)})
assert(api.saveBook())
api.act('newwar');api.act('restartwar')
assert.equal(api.dialog,'war')
assert.equal(api.book.land.length,11)
for(const i of [-1,0,12,1.5])api.act('province',i)
assert.equal(api.dialog,'war')
launch(api,11,[60,60,60,40])
// Legacy manual saves have no war identifier. Also exercise packed matches.
delete api.match.config.warId
const manual=JSON.stringify(api.match)
db.set(slot,manual)
for(let i=0;i<70;i++)api.match.unit(0,910+i,1400)
const packed=api.packSave(JSON.stringify(api.match))
assert(packed.startsWith('HV1:'))
api.finish('Victory');api.finish('Victory')
assert.deepEqual(api.book.land,land)
assert.equal(api.book.records[6],1)
assert(api.kingdomUnited())
const complete=db.get(key)
api.restoreBattle(manual);api.finish('Fallen')
assert.equal(db.get(key),complete)
api.show('war');api.act('restartwar')
assert.deepEqual(api.book.land,land)
api.act('newwar')
assert.equal(api.dialog,'newwar')
assert.equal(db.get(key),complete)
writable=false
api.act('restartwar')
assert.equal(api.dialog,'newwar')
assert.deepEqual(api.book.land,land)
assert.equal(db.get(key),complete)
writable=true
api.act('restartwar');api.act('restartwar')
assert.equal(api.dialog,'war')
api=open()
assert.deepEqual(api.book.land,[])
assert.equal(api.book.warId,1)
assert.deepEqual(api.book.claims,land)
assert(api.achievements().slice(-12).every(([,earned])=>earned))
for(const [k,v] of Object.entries(story))assert.deepEqual(api.book[k],v)
assert.equal(api.book.records[6],1)
assert.equal(db.get(slot),manual)
assert.deepEqual(JSON.parse(db.get(other)),{land:[7],cycle:5})
launch(api,4,[0,0,0,0])
api.finish('Victory')
for(const data of [manual,packed])for(const outcome of ['Victory','Fallen']){
 api.restoreBattle(data)
 api.finish(outcome)
 assert.deepEqual(api.book.land,[4])
 assert.equal(api.book.records[6],2)
}
launch(api,9,[20,0,0,0]);api.finish('Victory')
launch(api,2,[20,20,0,0]);api.finish('Fallen')
assert.deepEqual(api.book.land,[4])
assert.deepEqual(api.warTribute(),[20,0,0,0])
// New Game+ resets story progression only. A legacy full map may lack claims.
api.act('newcycle')
assert.equal(api.book.cycle,3)
assert.deepEqual(api.book.stars,{})
assert.deepEqual(api.book.land,[4])
assert.equal(api.book.warId,1)
db.set(key,JSON.stringify({land}))
api=open()
api.act('newwar');api.act('restartwar')
assert.deepEqual(open().book.claims,land)
console.log('12 tribute amounts, war completion, failed write, restart, honours, profiles, old slots and New Game+ passed')

// 21. Exercise the same profile store, including pre-honours profiles.
for(const a of [0,1])for(const b of [0,1]){
 db.set(key,JSON.stringify({choices:{9:a,19:b},stars:{24:1}}))
 api=open()
 const allowed=a&&b?[1]:a||b?[0,1]:[0,2]
 assert.deepEqual(api.endings(),allowed)
 for(const i of [0,1,2,2])api.act('crown',i)
 api.act('newcycle')
 assert.deepEqual(open().book.crowns,allowed)
 assert.equal(open().book.lastCrown,allowed.at(-1))
 assert.deepEqual(open().book.choices,{})
}
const stars=Object.fromEntries(Array.from({length:10},(_,i)=>[i+1,3]))
db.set(key,JSON.stringify({stars:{...stars,10:1},perks:[0,1]}))
api=open()
assert.equal(api.medalCount(),19)
api.act('perk',3);api.act('banner',4)
assert.deepEqual(api.book.perks,[0,1])
assert(!api.book.banner)
api.book.stars[10]=3
api.act('perk',3);api.act('banner',4);api.act('perk',2)
api.act('newcycle')
api=open()
assert.equal(api.medalCount(),20)
assert.deepEqual(api.book.perks,[0,1,3])
assert.equal(api.book.banner,4)
api.act('perk',3);api.act('perk',2)
assert.deepEqual(api.book.perks,[0,1,2])
for(let i=1;i<=24;i++)api.book.stars[i]=3
api.book.land=land
assert.equal(api.medalCount(),60)
api.act('banner',12)
assert.equal(open().book.banner,12)

const battle=(mission,choices={},perks=[0,1,2])=>R.setupBattle({mode:1,map:R.missions[mission][4],mission,difficulty:2,lord:0,choices,perks})
for(const n of [9,10,11,19,20,21,24]){
 const base=battle(n),stock=base.stock.slice()
 const patron=battle(n,{},[0,1,3])
 assert.equal(patron.stock[7],stock[7]+15)
 assert.equal(patron.stock[2],stock[2]-55)
 assert.equal(patron.stock[5],stock[5]-6)
 base.harvest()
 for(const a of [0,1])for(const b of [0,1]){
  const g=battle(n,{9:a,19:b})
  const grants=[a,b].slice(0,Number(n>9)+Number(n>19))
  const cash=grants.filter(Boolean).length,pairs=grants.length-cash
  assert.deepEqual(g.stock,stock.map((v,i)=>v+cash*([85,30,0,10][i]||0)))
  assert.deepEqual(g.soldiers.filter(u=>u.selfSupplied).map(u=>u.kind),Array(pairs).fill([0,1]).flat())
  assert.equal(g.soldiers.length,base.soldiers.length+2*pairs)
  g.harvest()
  assert.equal(g.stock[3],base.stock[3]+cash*10)
 }
}
const allies=battle(24,{9:0,19:0})
for(let i=0;i<80;i++)allies.unit(0,800,1200)
const raw=JSON.stringify(allies),compressed=api.packSave(raw)
assert(compressed.startsWith('HV1:'))
for(const save of [raw,compressed]){
 api.restoreBattle(save)
 assert.equal(api.match.soldiers.filter(u=>u.selfSupplied).length,4)
}
console.log('Four decisions, rations, three endings, medal thresholds, legacy cycles and doctrine limits passed')
