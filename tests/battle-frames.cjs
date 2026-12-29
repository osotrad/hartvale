// Exercise the packed field paths without setting a hardware-dependent FPS target.
const assert=require('node:assert/strict')
const {chromium}=require('playwright')
;(async()=>{
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  const p=await browser.newPage({viewport:{width:904,height:406},deviceScaleFactor:2.625,isMobile:true,hasTouch:true,locale:'ar-EG'})
  const errors=[]
  p.on('pageerror',e=>errors.push(e.message))
  await p.route('https://hartvale.test/**',r=>r.fulfill({path:'dist/Hartvale.html'}))
  await p.goto('https://hartvale.test/')
  await p.waitForFunction(()=>$('loading').hidden)
  console.log(await p.evaluate(()=>{
   const check=(ok,msg)=>{if(!ok)throw Error(msg)}
   const banks=['icons','village','frontier','army','guild','citadel']
   const icons=document.createElement('div')
   icons.innerHTML=banks.map(bank=>icon(0,36,bank)).join('')
   document.body.append(icons)
   for(const [i,el] of [...icons.children].entries()){
    const bg=getComputedStyle(el).backgroundImage
    check(bg.startsWith('url("'+bundle['assets/'+banks[i]+'.webp']+'")'),'missing sheet '+banks[i])
   }
   icons.remove()
   const scene=setupBattle({mode:0,map:0,difficulty:2,lord:0,fog:true,rivals:3})
   scene.u=[];changeRealm(scene);show('menu')
   Object.assign(graphics,graphicsPresets[0],{reduced:false});resize()
   const sheet=sheets.troops,tmp=document.createElement('canvas')
   tmp.width=sheet.width;tmp.height=sheet.height
   const ctx=tmp.getContext('2d');ctx.drawImage(sheet,0,0)
   const data=ctx.getImageData(0,0,tmp.width,tmp.height).data
   let clips=0
   for(let id=0;id<92;id++){
    const k=id%23,frames=troopFrames[id],side=Math.floor(id/23)
    check(frames.length===(k<2?6:siegeRoles.has(k)?1:13),'pose count '+id)
    const u=g.unit(k,1150+id%10*34,center+Math.floor(id/10)*32-140,[false,true,2,3][side])
    u.walk=true;u.face=id%2?1:-1
    for(let i=0;i<frames.length;i++){
     const rect=frames[i],[x,y,w,h,l,t,n]=rect
     check(x>=2&&y>=2&&x+w<=tmp.width-2&&y+h<=tmp.height-2&&l+w<=n&&t+h<=n,'atlas bounds')
     let ink=0
     for(let row=y;row<y+h;row++)for(let col=x;col<x+w;col++)if(data[4*(row*tmp.width+col)+3]>64)ink++
     check(ink>120,'empty pose '+id+'/'+i)
     u.walk=i>=(k<2?2:1)
     u.swing=k<2&&i===1?.2:0
     u.stride=u.walk?(i-(k<2?2:1)+.1)*(mounted(k)?49:28)/(k<2?4:12):0
     check(unitPose(u).art===rect,'wrong gait or dye '+id+'/'+i)
     person(u);clips++
    }
   }
   check(clips===804,'missing clips')
   const before=JSON.stringify(g)
   cam.x=1300;cam.z=1;constrain();render();render()
   check(JSON.stringify(g)===before,'drawing affected the realm')
   const sign=estateSigns[1].tile.toDataURL()
   action('language');check(estateSigns[1].tile.toDataURL()!==sign,'stale estate language')
   action('language')
   cam.z=2.7;constrain()
   check(!Array.isArray(unitPose(g.u[0]).art),'missing close-up painting')
   // Compare the CPU mask against the radial falloff, including overlaps and
   // clipping at both ends of a row. Repeated rendering must reuse its buffer.
   g.u=[];g.b=[]
   const add=(x,y)=>g.u.push({x,y,kind:0,hp:1,red:false})
   add(0,0);add(MW,MH);add(1502.5,1307.5);add(2190,1300)
   fogLayer()
   const mask=fogLayer.mask,pixels=fogLayer.pixels
   fogLayer();check(fogLayer.pixels===pixels,'unnecessary buffer allocation')
   const alpha=mask.getContext('2d').getImageData(0,0,mask.width,mask.height).data
   for(let y=0;y<mask.height;y++)for(let x=0;x<mask.width;x++){
    let expected=188
    for(const u of g.u)expected*=clamp((Math.hypot(x+.5-u.x/10,y+.5-u.y/10)/41.5-.7)/.3,0,1)
    check(Math.abs(alpha[4*(x+y*mask.width)+3]-expected)<2,'wrong fog opacity')
   }
   return {clips,mask:[mask.width,mask.height]}
  }))
  assert.deepEqual(errors,[])
 }finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
