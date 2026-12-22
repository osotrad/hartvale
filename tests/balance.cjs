const load=require('./realm.cjs')
const {Realm,dist}=load
function run(play,mode=0,verbose=false){
 let g=new Realm(mode),made=0,built=[],launched=0
 const sites=[[14,564,1510],[3,963,1040],[7,717,1083],[8,1000,1210],[14,700,1530],[2,560,1060],[9,1090,1310],[1,861,1088],[4,884,1540],[5,766,1640],[6,1020,1510],[10,830,1420],[9,1088,1120],[11,625,983],[8,1200,900],[1,482,1400],[9,1080,1435],[7,398,1291],[9,938,1420],[8,604,1780]]
 for(let i=0;i<15000&&!g.end;i++){
  if(g.pending){let j=[1,0,2][g.boons.length];g.pending=false;g.boons.push(j);if(j===2)g.earn([180,0,0,0,0,0,0,50])}
  g.tick(.05)
  if(i%40===0&&play!=='idle'){
   let b=sites[made]
   if(b&&g.build(b[0],{x:b[1],y:b[2]})){made++;built.push(b[0])}
   if(i>2400&&g.keep.lv<3)g.upgrade(g.keep)
   if(i>540&&g.queue.length<2){
    let k=g.soldiers.length%3?1:0
    if(play==='assault'&&g.count(10)&&g.soldiers.filter(u=>u.kind===2).length<6)k=2
    g.train(k)
   }
   if(g.raid){
    let r=g.raiders.find(u=>dist(u,g.keep)<640)
    if(r&&g.volley<=g.t)g.barrage(r)
   }
   if(play==='assault'&&i>3600&&i-launched>2200&&g.soldiers.length>=16){
    launched=i;g.order(g.soldiers,g.foe,'advance',1,false,g.foe.id)
   }
  }
  if(verbose&&i%1200===1199)console.log([Math.round(g.t),g.wave,g.soldiers.length,g.raiders.length,g.u.length,~~g.keep.hp,~~g.foe.hp,g.foe.lv,g.b.filter(b=>b.red).length,made,g.stock.slice(0,4).join('-')].join(' '))
 }
 if(verbose)console.log(play,g.end,g.wave,'soldiers',g.u.length,'buildings',built,'left',g.raiders.slice(0,2).map(u=>[~~u.x,~~u.y,u.home,u.cmd,u.aim,u.path.length]))
 return g
}
if(require.main===module)for(let style of ['idle','defend','assault'])run(style,style==='assault'?1:0,true)
module.exports=run
