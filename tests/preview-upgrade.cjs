// Read a local checkout of the previous release. No browser profile is used.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const path=require('node:path')
function runtime(root){
 const read=f=>fs.readFileSync(path.join(root,'game',f),'utf8')
 const source=['land','logistics','guild','chronicle','sim','records'].map(f=>read(f+'.js')).join('\n')
 return Function('readPref',source+'\nreturn {setupBattle,packSave,unpackSave,decodeState}')((k,d)=>d)
}
const prior=process.argv[2]||'work/v043'
assert.match(fs.readFileSync(path.join(prior,'game/index.html'),'utf8'),/name="version" content="0\.4\.3"/)
const old=runtime(prior),next=runtime('.')
for(const fog of [true,false]){
 const g=old.setupBattle({mode:0,map:0,rivals:3,lord:1,difficulty:2,fog})
 g.started=true
 g.groups[1]=g.soldiers.map(u=>u.id)
 g.order(g.soldiers,{x:1380,y:1280})
 g.order(g.soldiers,{x:1770,y:1280},'advance',0,true)
 assert(g.signTruce())
 for(let i=0;i<20;i++)g.tick(.05)
 const snapshot=old.packSave(JSON.stringify(g))
 const restored=next.decodeState(JSON.parse(next.unpackSave(snapshot)))
 assert.deepEqual(restored.groups,g.groups)
 assert.equal(restored.truce,g.truce)
 assert.deepEqual(restored.stock,g.stock)
 assert.deepEqual(restored.soldiers.map(u=>u.jobs),JSON.parse(old.unpackSave(snapshot)).u.filter(u=>!u.red).map(u=>u.jobs))
 for(let i=0;i<30;i++)restored.tick(.05)
 const recent=next.decodeState(JSON.parse(next.unpackSave(next.packSave(JSON.stringify(restored)))))
 assert.deepEqual(recent.groups,g.groups)
 assert.equal(recent.t,restored.t)
}
console.log('0.4.3 squads, queued marches, treasury, truce, simulation and re-save passed with and without fog')
