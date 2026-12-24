const assert=require('node:assert/strict')
const R=require('./realm.cjs')
const mission=difficulty=>R.setupBattle({mission:8,map:R.missions[8][4],mode:1,lord:7,difficulty})
const restore=g=>Object.assign(Object.create(R.Realm.prototype),JSON.parse(JSON.stringify(g)))
{
 let g=mission(2)
 assert(g.build(7,{x:717,y:1083}))
 for(let i=0;i<200&&!g.count(7);i++)g.tick(.05)
 assert(g.count(7))
 R.escortWagon(g)
 for(let i=0;i<260;i++){
  if(i===150)g=restore(g)
  g.tick(.05)
  if(i<120)continue
  const w=g.wagon,p=w.route[0],guards=g.soldiers
  assert.equal(guards.length,3)
  const side=guards.map(u=>((u.y-w.y)*(p.x-w.x)-(u.x-w.x)*(p.y-w.y))/R.dist(w,p))
  assert(Math.min(...side)<-40&&Math.max(...side)>40,'escort both flanks on open ground')
  for(const u of guards){
   assert(u.convoy&&R.dist(u,w)<120)
   for(const v of guards)if(v!==u)assert(R.dist(u,v)>48,'escort spacing')
  }
 }
}
for(let level=0;level<=4;level++){
 let g=mission(level)
 const scout=g.u.find(u=>u.red&&u.scout)
 assert(scout&&g.u.filter(u=>u.red).length===3)
 for(let i=0;i<200;i++)g.tick(.05)
 assert.equal(R.convoyStatus(g),'market')
 g.add(7,590,1250)
 const tower=g.add(9,1430,1080)
 assert.equal(R.escortWagon(g).length,3)
 let detour=false,closest=Infinity,spy=Infinity
 for(let i=0;i<1300&&!g.end;i++){
  if(i===180)g=restore(g)
  const w=g.wagon,old={x:w.x,y:w.y}
  g.tick(.05)
  if(w.route.length>1)detour=true
  closest=Math.min(closest,R.dist(w,tower))
  const rival=g.u.find(u=>u.id===scout.id)
  if(rival)spy=Math.min(spy,R.dist(w,rival))
  assert(R.dist(old,w)<=37*.05+.001)
  assert(!R.overWater(w.x,w.y))
  assert(!R.nav(g,false)[R.cell(w.x,w.y)])
 }
 assert(detour&&closest>30)
 assert(spy<415)
 assert.equal(g.end,'Victory')
 assert(R.dist(g.wagon,g.estates[1])<=30)
}
{
 const g=mission(2),w=g.wagon
 g.add(7,590,1250)
 for(const u of g.soldiers){u.x=600;u.y=1250}
 R.advanceConvoy(g,.05)
 assert.equal(R.convoyStatus(g),'waiting')
 assert.equal(w.x,930)
 assert(!g.valid(14,w))
 // Close a gate in a small enclosure, then reopen it and recompute the path.
 for(const [x,y,X,Y] of [[1020,1190,840,1190],[840,1190,840,1370],[840,1370,1020,1370],[1020,1190,1020,1240],[1020,1320,1020,1370]]){
  const b=g.add(16,(x+X)/2,(y+Y)/2)
  b.a={x,y};b.b={x:X,y:Y}
 }
 const gate=g.add(15,1020,1280)
 gate.closed=true
 g.soldiers.forEach((u,i)=>Object.assign(u,{x:w.x-30,y:w.y+(i-1)*30}))
 const [guard]=R.escortWagon(g)
 for(let i=0;i<40;i++)g.tick(.05)
 assert.equal(R.convoyStatus(g),'blocked')
 assert.equal(w.x,930)
 assert(g.soldiers.every(u=>u.x<gate.x))
 gate.closed=false;g.rev++
 const crossed=new Set()
 for(let i=0;i<120;i++){
  g.tick(.05)
  for(const unit of [w,...g.soldiers]){
   assert(!R.nav(g,false)[R.cell(unit.x,unit.y)])
   if(Math.abs(unit.x-gate.x)<4){
    assert(Math.abs(unit.y-gate.y)<40)
    crossed.add(unit)
   }
  }
 }
 assert.equal(R.convoyStatus(g),'moving')
 assert.equal(crossed.size,4)
 assert(g.soldiers.every(u=>u.x>gate.x))
 assert(R.dist(g.soldiers[1],g.soldiers[2])>100,'reform after crossing')
 g.issue(guard,{x:guard.x,y:guard.y,cmd:'guard'})
 assert(!guard.convoy)
}
{
 const g=mission(2),w=g.wagon
 g.add(7,590,1250)
 for(const u of g.soldiers)Object.assign(u,{x:600,y:1200})
 const scout=g.u.find(u=>u.scout)
 Object.assign(scout,{x:w.x+15,y:w.y})
 g.truce=5
 for(let i=0;i<50;i++)R.checkBattle(g,.05)
 assert.equal(w.hp,160)
 g.endTruce()
 for(let i=0;i<480&&!g.end;i++)R.checkBattle(g,.05)
 assert.equal(g.end,'Fallen')
 assert.equal(w.hp,0)
}
console.log('Mission 8 passed on five difficulties with escort, detour, interception, save, gate, truce and loss checks')
