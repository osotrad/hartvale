const fs=require('node:fs')
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const db=new Map(),key='hart.3.1.'
const api=Function('readPref','storePref','localStorage','$','L',`
let g,dialog='',now=true
${fs.readFileSync('game/records.js','utf8')}
return {manualCopy,removeManual,packSave,unpackSave,readData,saveBook,save,book,saveSlot,unsaved,reserveSpace,start(state){g=state},switchTo(i){profile=i}}
`)((k,d)=>db.get(k)??d,(k,v)=>{
 const size=[...db].reduce((s,[name,value])=>s+(k===name?0:value.length),0)
 if(size+String(v).length>limit)return false
 db.set(k,String(v));return true
},{getItem:k=>db.get(k)??null,removeItem:k=>db.delete(k)},()=>({querySelector:()=>({})}),t=>t)
let limit=5242880
const g=R.setupBattle({map:6,rivals:3,difficulty:2,lord:1,mode:0})
g.started=true
for(let i=0;i<188;i++)g.unit(i%23,840+i*1.3,1320+i*1.9)
R.patrolLine(g,R.supplyLines(g)[0],g.soldiers.slice(0,2))
g.order(g.soldiers.slice(2),{x:4500,y:1650},'move',1)
for(let i=0;i<12;i++)g.tick(.05)
const raw=JSON.stringify(g),packed=api.packSave(raw)
assert.equal(api.unpackSave(packed),raw)
assert(packed.length<raw.length*.6)
assert.throws(()=>api.unpackSave(packed.slice(0,-1)))
assert.equal(api.unpackSave(raw),raw)
const clone=Object.assign(Object.create(R.Realm.prototype),JSON.parse(api.unpackSave(packed)))
for(let i=0;i<30;i++){g.tick(.05);clone.tick(.05)}
assert.equal(JSON.stringify(g),JSON.stringify(clone))
api.start(g)
for(let i=1;i<=3;i++){
 api.switchTo(i);assert(api.save())
 for(let j=0;j<13;j++)api.saveSlot(j)
 assert(!api.unsaved())
}
const states=[...db.keys()].filter(k=>/slot|current/.test(k))
assert.equal(states.length,42)
for(let k of states)assert.equal(JSON.stringify(api.readData(k)),JSON.stringify(g))
api.switchTo(1)
const manual=db.get(key+'slot0')
limit=[...db.values()].reduce((s,v)=>s+v.length,0)
api.book.stars[1]=3
assert(api.saveBook())
assert.equal(api.readData(key+'book').stars[1],3)
api.book.stars[2]=2
limit=0
assert(!api.saveBook()&&!api.save()&&api.unsaved())
assert.equal(api.readData(key+'book').stars[2],undefined)
assert.equal(db.get(key+'slot0'),manual)
limit=5242880
assert(api.save()&&!api.unsaved())
assert.equal(api.readData(key+'book').stars[2],2)
console.log('42 snapshots, 200 units, exact patrol/march replay, quota and retry passed.',raw.length,'→',packed.length)

// NEW-02. A failed manual write preserves the old slot and retries the
// requested snapshot through ordinary save(), even after play continues.
g.tick(.05)
const requested=JSON.stringify(g)
limit=0
api.saveSlot(0)
assert(api.unsaved()&&!api.save())
assert.equal(api.manualCopy(0),null)
assert.equal(db.get(key+'slot0'),manual)
g.tick(.05)
limit=5242880
assert(api.save()&&!api.unsaved())
assert.equal(JSON.stringify(api.readData(key+'slot0')),requested)
assert.equal(JSON.stringify(api.readData(key+'current')),JSON.stringify(g))
console.log('Pending manual save retried with the original snapshot')

// NEW-02. Even at quota, consent is bound to the exact profile and slot.
for(const i of [-1,10,11,12,0.5,'1',NaN])assert.equal(api.manualCopy(i),null)
const copy=api.manualCopy(0)
assert(copy)
api.switchTo(2)
assert(!api.removeManual(copy))
api.switchTo(1)
db.set(copy.key,'damaged')
assert(!api.removeManual(copy))
const expected=new Map(db)
expected.delete(copy.key)
limit=0
assert(api.removeManual(api.manualCopy(0)))
assert.deepEqual(db,expected)
assert(!api.removeManual(copy))
console.log('Manual deletion verified at quota across profiles, protected slots and stale confirmations')
