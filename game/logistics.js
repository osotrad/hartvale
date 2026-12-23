'use strict'
// Freight takes the same walkable routes as soldiers. A blocked delivery waits for a route revision.
function ship(g,b,resource,amount){
 if(!amount)return
 const h=g.side(b.red)
 if(!g.config){h.stock[resource]+=amount;return}
 g.carts??=[]
 let m=nav(g,b.red),start=at(free(m,b))
 let blocked=g.carts.find(c=>c.source===b.id&&c.stuck&&c.cargo===resource)
 if(blocked){blocked.amount+=amount;return}
 g.carts.push({...start,red:b.red,source:b.id,cargo:resource,amount,rev:-1})
}
function advanceFreight(g,dt){
 if(!g.carts?.length)return
 for(let cart of g.carts){
  const {red,cargo}=cart
  let hall=g.seat(red)
  if(!hall){cart.done=true;continue}
  if(cart.rev!==g.rev){
   let m=nav(g,red)
   const sinks=[hall,...g.b.filter(b=>b.red===red&&b.active&&(b.k===(cargo===3?26:25)||b.k===45))]
   let sink=sinks.sort((a,b)=>dist(cart,a)-dist(cart,b))[0]
   if(m[cell(cart.x,cart.y)])Object.assign(cart,at(free(m,cart)))
   let end=at(free(m,sink))
   cart.route=path(m,cart,end)
   cart.stuck=!cart.route.length&&dist(cart,end)>20
   cart.rev=g.rev
  }
  if(cart.stuck)continue
  let p=cart.route[0]
  if(!p){g.side(red).stock[cargo]+=cart.amount;cart.done=true;continue}
  let d=dist(cart,p),speed=(Math.abs(cart.y-center)<55?105:75)*(1+Math.min(.75,g.count(37,red)*.25))
  let a=Math.min(1,dt*speed/Math.max(.01,d))
  cart.face=p.x>cart.x?1:-1
  cart.x+=(p.x-cart.x)*a;cart.y+=(p.y-cart.y)*a
  if(a===1)cart.route.shift()
  if(!(g.truce>g.t)&&g.u.some(u=>!!u.red!==!!red&&dist(cart,u)<50)){
   g.side(!red).stock[cargo]+=cart.amount
   cart.done=true;g.effect('dust',cart,.8)
  }
 }
 g.carts=g.carts.filter(c=>!c.done)
}
function reveal(g){
 if(!g.config?.fog)return
 for(let red of [false,true]){
  let own=[...g.b,...g.u].filter(o=>!!o.red===red&&o.hp>0)
  for(let o of [...g.b,...g.u])if(!!o.red!==red){
   o.exposed=own.some(s=>dist(s,o)<(s.kind===9?660:s.k===0||s.k===12?640:s.k===9||s.k===29?565:415))
   if(o.exposed)o.discovered=true
  }
 }
}
function visible(o){return !g.config?.fog||!o.red||o.exposed}
function fogLayer(){
 if(!g.config?.fog)return
 const mask=fogLayer.mask??=document.createElement('canvas')
 if(mask.width!==MW/10){mask.width=MW/10;mask.height=MH/10}
 let p=mask.getContext('2d')
 p.globalCompositeOperation='source-over';p.clearRect(0,0,mask.width,mask.height)
 p.fillStyle='#071425bc';p.fillRect(0,0,mask.width,mask.height)
 p.globalCompositeOperation='destination-out'
 for(let o of [...g.b,...g.u])if(!o.red){
  let r=o.kind===9?66:o.k===0?64:o.k===9||o.k===29?56.5:41.5
  let x=o.x/10,y=o.y/10,f=p.createRadialGradient(x,y,r*.7,x,y,r)
  f.addColorStop(0,'black');f.addColorStop(1,'transparent')
  p.fillStyle=f;p.fillRect(x-r,y-r,2*r,2*r)
 }
 c.drawImage(mask,0,0,MW,MH)
}
