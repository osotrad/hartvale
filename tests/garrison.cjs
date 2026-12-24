// C/16. The archer and swordsman are on the same walkable side of a wall.
const assert=require('node:assert/strict')
const R=require('./realm.cjs')
function battle(red=false,k=16,kind=1,x=1290){
 const g=R.setupBattle({mode:0,map:0,difficulty:2,lord:0})
 g.u=[]
 const wall=g.add(k,1320,1280,red)
 if(k===16){wall.a={x:1320,y:1180};wall.b={x:1320,y:1380}}
 const archer=g.unit(kind,x,1280,red)
 g.issue(archer,{x:1290,y:1280,cmd:'move',post:wall.id})
 return {g,wall,archer}
}
function focus(g,u,v){
 g.issue(u,{x:v.x,y:v.y,cmd:'attack',focus:v.id})
}
function released(g,u){
 assert(!u.garrison&&!u.post)
 assert.equal(R.nav(g,u.red)[R.cell(u.x,u.y)],0)
}
for(const red of [false,true])for(const direct of [false,true])
 for(const reverse of [false,true])for(const settled of [true,false]){
  const {g,wall,archer}=battle(red)
  if(settled)g.fight(.05)
  const soldier=g.unit(0,1265,1280,!red)
  if(direct)focus(g,soldier,archer)
  if(reverse)g.u.reverse()
  g.fight(.05)
  assert.equal(archer.garrison,wall.id)
  assert.equal(archer.hp,70,JSON.stringify({red,direct,reverse,settled}))
  assert.equal(wall.hp,245)
  assert.notEqual(soldier.aim,archer.id)
  assert(soldier.wait<=0)
  if(direct)assert.equal(soldier.focus,archer.id)
  g.hit(soldier,archer,16,0,.92)
  assert.equal(archer.hp,70)
  assert(soldier.wait<=0)
  g.hit(g.unit(19,1110,1280,!red),wall,wall.hp,2,4)
  released(g,archer)
  for(let i=0;i<8&&archer.hp===70;i++)g.fight(.05)
  assert.equal(archer.hp,54)
  if(direct)assert.equal(soldier.aim,archer.id)
 }
// An attack ordered on a posted archer hits the fort first. A later
// soldier in this step can hit the archer as soon as a ram opens it.
for(const red of [false,true]){
 const {g,wall,archer}=battle(red)
 const ram=g.unit(17,1270,1280,!red)
 const soldier=g.unit(0,1265,1280,!red)
 focus(g,ram,archer);focus(g,soldier,archer)
 g.fight(.05)
 assert.equal(wall.hp,245-154)
 assert.equal(archer.hp,70)
 assert.equal(ram.aim,wall.id)
 ram.wait=0
 g.fight(.05)
 assert(!g.b.includes(wall))
 released(g,archer)
 assert.equal(archer.hp,54)
 assert.equal(soldier.focus,archer.id)
}
// Cover applies to incoming arrows and stones. All three archer classes
// can still shoot back. Every supported structure can lose its staff.
for(const k of [9,15,16,29,30])for(const kind of [1,7,8]){
 const {g,wall,archer}=battle(false,k,kind,k===16?1290:1270)
 wall.wait=10
 const enemy=g.unit(1,archer.x-25,1280,true)
 g.fight(.05)
 assert.equal(archer.garrison,wall.id)
 assert.equal(archer.hp,archer.max-5.5)
 assert.equal(enemy.hp,enemy.max-R.types[kind][2])
 const engine=g.unit(19,1070,1280,true)
 focus(g,engine,archer)
 g.fight(.05)
 assert.equal(archer.hp,archer.max-5.5-12)
 wall.active=false
 const soldier=g.unit(0,archer.x-25,1280,true)
 g.u.reverse()
 g.fight(.05)
 released(g,archer)
 assert.equal(archer.hp,archer.max-5.5-12-16)
}
// Cached targets and retaliation must not bypass elevation. Prefer an
// accessible ground unit. Withdrawal makes the archer vulnerable again.
{
 const {g,archer,wall}=battle()
 const soldier=g.unit(0,1265,1280,true)
 soldier.aim=soldier.retaliate=archer.id
 soldier.scan=1;soldier.alertUntil=5
 const guard=g.unit(0,1265,1250)
 g.fight(.05)
 assert.equal(guard.hp,104)
 assert.equal(archer.hp,70)
 guard.hp=0
 soldier.retaliate=archer.id
 soldier.wait=0
 g.fight(.05)
 assert.equal(soldier.aim,wall.id)
 assert.equal(archer.hp,70)
 g.issue(archer,{x:1160,y:1280,cmd:'move'})
 released(g,archer)
 focus(g,soldier,archer)
 g.fight(.05)
 assert.equal(archer.hp,54)
}
// Merely reserving a post gives no protection. Dismantling a post while
// paused also leaves no stale cover on the next step.
for(const enRoute of [false,true]){
 const {g,archer,wall}=battle(false,16,1,enRoute?1160:1290)
 g.fight(.05)
 if(!enRoute){
  assert.equal(archer.garrison,wall.id)
  g.b.splice(g.b.indexOf(wall),1);g.rev++
 }
 const soldier=g.unit(0,archer.x-25,1280,true)
 g.u.reverse()
 g.fight(.05)
 assert.equal(archer.hp,54)
 if(enRoute)assert(!archer.garrison&&archer.post===wall.id)
 else released(g,archer)
}
// The visible archer must not grant a target lock on a hidden structure.
{
 const {g,archer,wall}=battle(true)
 g.config.fog=true
 const attacker=g.unit(5,1265,1280)
 attacker.exposed=archer.exposed=true
 wall.exposed=false
 focus(g,attacker,archer)
 g.fight(.05)
 assert(!attacker.aim)
 assert.equal(wall.hp,245)
 assert.equal(archer.hp,70)
 wall.exposed=true
 g.fight(.05)
 assert.equal(wall.hp,245-19)
 assert.equal(archer.hp,70)
}
// Use the production decoder and both save formats with isolated preferences.
const saves=Function('R','readPref',`
 const {Realm,selectRegion,reveal,names,troopNames,modes,games,regions,missions}=R
 ${require('node:fs').readFileSync('game/records.js','utf8')}
 return {packSave,unpackSave,decodeState}
`)(R,(key,value)=>value)
function reload(g,packed){
 const json=JSON.stringify(g)
 const data=packed?saves.packSave(json):json
 assert.equal(data.startsWith('HV1:'),packed)
 return saves.decodeState(JSON.parse(saves.unpackSave(data)))
}
for(const packed of [false,true]){
 const {g,wall,archer}=battle(false,16,1,1160)
 if(packed)for(let i=0;i<70;i++)g.unit(0,480+i%10*32,300+Math.floor(i/10)*32)
 g.issue(archer,{x:1140,y:1280,cmd:'move'},true)
 g.fight(.05)
 const h=reload(g,packed),u=h.u[0]
 assert(!u.garrison&&u.post===wall.id)
 for(let i=0;i<60&&!u.garrison;i++)h.fight(.05)
 assert.equal(u.garrison,wall.id)
 const rival=h.unit(0,u.x-25,1280,true)
 focus(h,rival,u)
 const restored=reload(h,packed),v=restored.u[0]
 restored.fight(.05)
 assert.equal(v.hp,70)
 const fort=restored.b.find(b=>b.id===wall.id)
 v.x=fort.x // Simulate an older snapshot with a blocked ground anchor.
 restored.hit(restored.u.at(-1),fort,fort.hp,0,1)
 released(restored,v)
 assert.equal(v.cmd,'move')
 assert.equal(v.home.x,1140)
 assert.equal(v.jobs.length,0)
}
console.log('C/16 garrison protection, breach, ranged fire, withdrawal, JSON and HV1 orders passed')
