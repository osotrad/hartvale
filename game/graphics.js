'use strict'
// Device preferences are deliberately separate from campaigns and snapshots.
const graphicsPresets=[
 {resolution:0,shadows:false,lighting:false,particles:false,weather:false},
 {resolution:1,shadows:true,lighting:true,particles:false,weather:true},
 {resolution:2,shadows:true,lighting:true,particles:true,weather:true}
]
function loadGraphics(){
 const options={...graphicsPresets[1],adaptive:true,reduced:matchMedia('(prefers-reduced-motion: reduce)').matches}
 try{
  const saved=JSON.parse(readPref('hart.graphics','null'))
  for(const key of Object.keys(options)){
   if(key==='resolution'?[0,1,2].includes(saved?.resolution):typeof saved?.[key]==='boolean')options[key]=saved[key]
  }
 }catch{}
 return options
}
const graphics=loadGraphics()
const resolutionCaps=[1,1.5,2.5]
const graphicsSwitches=[
 ['shadows','Cast shadows','الظلال الممتدة'],
 ['lighting','Daylight & lanterns','ضوء النهار والفوانيس'],
 ['weather','Rain & snow','المطر والثلج'],
 ['particles','Dust & sparks','الغبار والشرر'],
 ['reduced','Reduce motion','تقليل الحركة'],
 ['adaptive','Adaptive resolution','دقة تلقائية']
]
// Only change the field buffer. Keep CSS, hit testing, the quality preference
// and the simulation independent. Require sustained pressure, then much longer
// headroom to recover. Never re-paint a whole landscape when changing scale.
const adaptiveField={
 level:0,elapsed:0,frames:0,slow:0,stable:0,
 clearWindow(){this.elapsed=this.frames=this.slow=0},
 reset(){this.level=this.stable=0;this.clearWindow()},
 cap(){
  const i=graphics.resolution
  if(this.level===0)return resolutionCaps[i]
  if(this.level===1)return [.8,1,1.5][i]
  return this.level===2 ? .72 : .55
 },
 sample(dt){
  if(!graphics.adaptive)return
  this.elapsed+=dt;this.frames++
  if(dt>36)this.slow++
  if(this.elapsed<1000||this.frames<4)return
  const mean=this.elapsed/this.frames,busy=this.slow>=this.frames*.45
  this.clearWindow()
  let next=this.level
  if(mean>40&&busy){
   next=Math.min(3,this.level+(mean>100?2:1))
   this.stable=0
  }else if(mean<21&&this.level){
   if(++this.stable>=10){next--;this.stable=0}
  }else this.stable=0
  if(next===this.level)return
  this.level=next
  resize();titleEffects()
 }
}
function titleEffects(){
 document.documentElement.classList.toggle('economyView',adaptiveField.level>0||graphics.resolution===0&&!graphics.lighting)
 document.documentElement.classList.toggle('still',graphics.reduced)
 document.documentElement.classList.toggle('sunlit',graphics.lighting)
}
titleEffects()
function graphicsTier(){
 return graphicsPresets.findIndex(p=>Object.keys(p).every(k=>graphics[k]===p[k]))
}
function tierName(i){
 return [L('Performance','أداء'),L('Balanced','متوازن'),L('High','عالٍ')][i]||L('Custom','مخصّص')
}
function fieldScale(){
 const cap=adaptiveField.cap()
 // Bound the main buffer on large displays without changing camera or hit coordinates.
 return Math.min(devicePixelRatio,cap,Math.sqrt(8300000/(innerWidth*innerHeight)),8192/Math.max(innerWidth,innerHeight))
}
// A short local timing history is useful when WebView stutters without
// reproducing on desktop. No network, storage or active HUD updates.
const fieldTiming={
 intervals:new Float32Array(720),logic:new Float32Array(720),paint:new Float32Array(720),
 next:0,count:0,last:0,
 pause(){this.last=0;adaptiveField.clearWindow()},
 cost(start,draw){
  if(!this.count||!this.last)return
  const i=(this.next+this.intervals.length-1)%this.intervals.length
  this.logic[i]=draw-start;this.paint[i]=performance.now()-draw
 },
 reset(){this.next=this.count=this.last=0},
 record(ms){
  if(this.last&&ms>this.last){
   this.intervals[this.next]=ms-this.last
   this.logic[this.next]=this.paint[this.next]=0
   adaptiveField.sample(ms-this.last)
   this.next=(this.next+1)%this.intervals.length
   if(this.count<this.intervals.length)this.count++
  }
  this.last=ms
 },
 summary(){
  let total=0,n=0,peak=0,logic=0,paint=0
  while(n<this.count&&total<5000){
   const i=(this.next+this.intervals.length-1-n)%this.intervals.length
   const dt=this.intervals[i]
   logic+=this.logic[i];paint+=this.paint[i]
   total+=dt;peak=Math.max(peak,dt);n++
  }
  if(total<1000)return ''
  return '<p id="frameReport">'+L('Recent play','اللعب الأخير')+' · '+Math.round(1000*n/total)+
   L(' FPS · longest frame gap ',' إطار/ث · أطول فاصل بين الإطارات ')+Math.round(peak)+L(' ms',' مللي ثانية')+'<br>'+
   L('Game logic ','منطق اللعبة ')+Math.round(logic/n)+L(' ms · drawing commands ',' مللي ثانية · أوامر الرسم ')+Math.round(paint/n)+
   L(' ms · visible units ',' مللي ثانية · الوحدات المرئية ')+g.u.filter(visible).length+'</p>'
 }
}
function graphicsPanel(){
 function option(name,action,active){
  return '<button class="action '+(active?'active':'')+'" data-a="'+action+'" aria-pressed="'+active+'">'+name+'</button>'
 }
 function choices(label,items){
  return '<div class="quality" role="group" aria-label="'+label+'">'+items.join('')+'</div>'
 }
 const tier=graphicsTier()
 return [L('Graphics','الرسومات'),
  '<canvas id="sceneSample" width="1056" height="176" aria-hidden="true"></canvas>'+
  choices(L('Quality','الجودة'),graphicsPresets.map((p,i)=>option(tierName(i),'quality:'+i,tier===i)))+
  '<div class="pixelCount"><strong>'+tierName(tier)+(adaptiveField.level?L(' · Auto',' · تلقائي'):'')+'</strong><span>'+L('Field resolution','دقة الميدان')+' <bdi dir="ltr">'+canvas.width+' × '+canvas.height+'</bdi></span></div>'+
  choices(L('Resolution limit','حدّ الدقة'),resolutionCaps.map((v,i)=>option(L('Up to ','حتى ')+'<bdi dir="ltr">'+v+'×</bdi>','resolution:'+i,graphics.resolution===i)))+
  '<div class="visualOptions">'+graphicsSwitches.map(([key,en,ar],i)=>option(L(en,ar),'visual:'+i,graphics[key])).join('')+'</div>'+
  fieldTiming.summary()+actions(btn('Back','back'))]
}
function previewField(){
 const el=$('sceneSample'),p=el.getContext('2d')
 const w=Math.min(canvas.width,canvas.height*6,el.width*D*.68),h=w*el.height/el.width
 p.drawImage(canvas,(canvas.width-w)/2,(canvas.height-h)/2,w,h,0,0,el.width,el.height)
}
function adjustGraphics(action,i){
 fieldTiming.reset()
 adaptiveField.reset()
 if(action==='quality')Object.assign(graphics,graphicsPresets[i])
 if(action==='resolution'&&graphicsPresets[i])graphics.resolution=i
 if(action==='visual'){
  const key=graphicsSwitches[i]?.[0]
  if(key)graphics[key]=!graphics[key]
 }
 const saved=storePref('hart.graphics',JSON.stringify(graphics))
 if(D!==fieldScale())resize()
 landscape()
 titleEffects();render();show('graphics')
 if(!saved)notice(L('Graphics applied for this session only','طُبّقت إعدادات الرسومات لهذه الجلسة فقط'))
}
