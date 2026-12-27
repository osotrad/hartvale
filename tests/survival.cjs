// Audit 19b. A defensive economy on Hartvale, Wolfwood and Blackwater. All builds, upgrades, trades and recruitment use the normal rules.
const R=require('./realm.cjs')
const assert=require('node:assert/strict')
const hartvale=[[14,564,1510],[3,963,1040],[7,717,1083],[8,1000,1210],[14,700,1530],[2,560,1060],[9,1090,1310],[1,861,1088],[4,884,1540],[5,766,1640],[6,1020,1510],[10,830,1420],[9,1088,1120],[11,625,983],[8,1200,900],[1,482,1400],[9,1080,1435],[7,398,1291],[9,938,1420],[8,604,1780]]
function run(difficulty,lord,trace,map,waves,rebuild){
 assert(Number.isInteger(waves)&&waves>=10&&waves<=100,'Expected 10 to 100 waves')
 assert(Number.isInteger(difficulty)&&difficulty>=0&&difficulty<=4)
 // Allow the slower Story muster plus the full existing stall timeout.
 const ticks=20*(waves*180+300)
 assert([0,2,9].includes(map),'No build plan for this map')
 // The last Hartvale barracks site is blocked in Blackwater.
 const sites=map===9?[...hartvale.slice(0,-1),[8,1190,1400]]:hartvale
 const g=R.setupBattle({mode:2,map,lord,difficulty})
 // Paired run: lose one staffed barracks at launch 24. The AI must
 // replace it with its own resources through the normal build path.
 const paid=[0,0,0]
 let lostAt,replacedAt
 if(rebuild){
  assert(waves>24)
  const build=g.build
  g.build=function(k,p,start,red){
   const ok=build.call(this,k,p,start,red)
   if(ok&&red&&k===8&&lostAt&&!replacedAt){
    replacedAt=this.t
    this.b.at(-1).paid.forEach((n,i)=>paid[i]+=n)
   }
   return ok
  }
 }
 let site=0,prior=0,completed=0,started=0,row
 const sizes=[]
 // Measure recruitment between launches, independently of the standing army.
 let turns=0,orders=0
 if(trace)console.error('lord,wave,turns,orders,attackers,army,queued,slots,barracks_levels,gold')
 for(let i=0;i<ticks&&!g.end&&completed<waves;i++){
  if(g.pending){
   const boon=[1,0,2][g.boons.length]
   g.boons.push(boon);g.pending=false
   if(boon===2)g.earn([180,0,0,0,0,0,0,50])
  }
  const think=g.thinkAt,draft=g.draft
  g.tick(.05)
  if(think!==g.thinkAt)turns++
  orders+=g.draft-draft
  if(g.wave!==prior){
   prior=g.wave;started=g.t
   const group=g.raiders
   if(trace)console.error([lord,prior,turns,orders,group.length,g.u.filter(u=>u.red===true).length,
    g.enemy.queue.length,g.slotsFor(true),g.count(8,true),g.enemy.stock[0]].join(','))
   if(rebuild&&prior===24){
    const b=g.b.find(b=>b.red===true&&b.k===8&&b.active)
    assert(b)
    b.hp=0
    lostAt=g.t
   }
   if(trace&&prior===waves){
    const barracks=g.b.filter(b=>b.red===true&&b.k===8)
    console.error(JSON.stringify({difficulty,lord,map,waves,rebuild,gold:g.enemy.stock[0],
     workers:[g.enemy.busy,g.enemy.stock[6]],barracks:barracks.map(b=>b.active?b.lv:0),
     attackers:group.length,replacementCost:paid,orderedAfter:replacedAt?Math.round(replacedAt-lostAt):null}))
   }
   turns=orders=0
   sizes.push(group.length)
   const roster=units=>units.map(u=>u.kind).sort((a,b)=>a-b).join('/')
   row=[difficulty,lord,prior,Math.round(g.t),g.busy,g.stock[6],g.stock[0],g.enemy.stock[0],g.soldiers.length,group.length,roster(g.soldiers),roster(group)]
  }
  if(!g.raid&&completed<prior&&!g.end){
   completed=prior;console.log([...row,Math.round(g.t-started),g.raiders.length].join(','))
  }
  if(i%40||g.end)continue
  const b=sites[site]
  if(b&&g.build(b[0],{x:b[1],y:b[2]}))site++
  if(i>2400&&g.keep.lv<3)g.upgrade(g.keep)
  if(site===sites.length){
   if(g.count(7)&&g.stock[0]>180){
    for(const j of [1,2,3])if(g.stock[j]<65)g.trade(j,true)
   }
   for(const b of g.b)if(!b.red&&[8,9,14,6].includes(b.k)&&b.lv<3&&g.stock[0]>150&&g.upgrade(b))break
   for(const [k,x,y] of sites)if(!g.b.some(b=>b.x===x&&b.y===y)&&g.build(k,{x,y}))break
  }
  if(i>540&&g.queue.length<2)g.train(g.soldiers.length%3?1:0)
  const raider=g.raiders.find(u=>R.dist(u,g.keep)<640)
  if(raider)g.barrage(raider)
  if(i%120===0)assert(g.stock.concat(g.enemy.stock).every(x=>Number.isFinite(x)&&x>=0))
  if(g.raid&&g.t-started>300)break
 }
 if(completed<waves)console.error('end',g.end||'-',Math.round(g.t),'completed',completed,'built',site,'foe',g.enemy.stock,'unresolved',g.raiders.map(u=>[u.kind,~~u.x,~~u.y,u.cmd,u.aim,u.wait,u.jobs.length,u.path.length]))
 if(completed===waves){
  assert(!g.raid&&!g.end)
  const sum=list=>list.reduce((a,b)=>a+b,0)
  assert(sum(sizes.slice(-5))>sum(sizes.slice(0,5)))
 }
 return completed
}
if(require.main===module){
 const args=process.argv.slice(2).filter(v=>!['--recruitment','--rebuild'].includes(v))
 const [difficulty=2,lord=0,map=0,waves=22]=args.map(Number)
 assert.equal(run(difficulty,lord,process.argv.includes('--recruitment'),map,waves,process.argv.includes('--rebuild')),waves)
}
