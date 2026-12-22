'use strict'
// Label, Arabic label, effect, Arabic effect, timber, stone, labour.
const trades=[
 ['Pig farm','حظيرة خنازير','Raises livestock','تنتج الماشية',24,0,1],
 ['Butcher','جزّار','Livestock to 14 food','يحوّل الماشية إلى 14 طعامًا',22,6,1],
 ['Hop garden','حقل الجنجل','Produces hops','ينتج الجنجل',20,0,1],
 ['Brewery','مخمرة','Hops to ale','تحوّل الجنجل إلى شراب',24,8,1],
 ['Tavern','حانة','Ale to gold and loyalty','تزيد الذهب والولاء مقابل الشراب',35,6,1],
 ['Iron mine','منجم حديد','Extracts iron for steel','يستخرج الحديد لصنع الفولاذ',35,12,2],
 ['Fletcher','صانع أقواس','Turns timber into spare bows','يحوّل الخشب إلى أقواس احتياطية',27,0,1],
 ['Armourer','صانع دروع','Steel into armour for new infantry','يصنع دروع المشاة من الفولاذ',30,14,1],
 ['Stockpile','مستودع','Adds 3 timber per harvest','يضيف 3 خشب في كل حصاد',32,6,1],
 ['Granary','صومعة','Reduces food waste by 2','تقلّل استهلاك الطعام بمقدار وحدتين',24,5,1],
 ['Well','بئر','Raises sanitation and loyalty','تحسّن النظافة والولاء',14,9,0],
 ['Healer','دار علاج','Heals wounded soldiers nearby','تعالج الجنود المصابين قربها',28,12,2],
 ['Round tower','برج دائري','Long-range defence','دفاع بعيد المدى',20,46,2],
 ['Wooden tower','برج خشبي','Cheap short-range defence','دفاع قريب المدى قليل التكلفة',34,0,1],
 ['Apiary','منحل','Honey for food and honour','ينتج العسل للطعام والشرف',18,5,1],
 ['Court','دار القضاء','Recovers stolen taxes','تستعيد الضرائب المسروقة',42,32,2]
]
// HP, reach, strike, cooldown, speed, gold, timber, steel, seconds, art index
const types=[
 [120,31,16,.92,72,18,0,0,4,-1],[70,177,11,1.18,75,22,6,0,5,-1],[145,278,20,2.65,49,46,26,6,9,-1],
 [72,28,9,1,78,9,0,0,3,0],[100,52,17,1.1,72,17,5,0,4,1],[120,67,19,1.25,62,22,9,0,5,2],[140,34,31,1.4,66,26,0,1,6,3],
 [60,135,8,.76,85,15,4,0,4,4],[86,186,26,1.94,64,27,5,1,6,5],[85,34,10,.88,137,26,0,0,4,6],
 [90,140,12,1.14,120,36,8,0,6,7],[180,36,26,1.17,109,42,0,3,7,8],[220,37,29,1.2,60,43,0,4,8,9],
 [260,42,34,1.29,94,65,0,6,10,10],[90,29,10,1,76,22,6,0,5,11],[105,30,11,1.05,68,21,5,0,5,12],[74,26,5,1.2,84,29,0,0,6,13],
 [350,43,8,2,46,42,35,2,9,14],[420,148,15,1.06,37,62,46,3,12,15]]
const extraNames=['Militia','Spearman','Pikeman','Axeman','Archer','Crossbowman','Scout','Horse archer','Knight','Royal guard','Heavy knight','Engineer','Siege crew','Medic','Battering ram','Siege tower']
const extraArabic=['ميليشيا','رمّاح','حامل حربة','محارب بالفأس','رامٍ','رامي نشّاب','كشّاف','رامٍ خيّال','فارس','حارس ملكي','فارس مدرّع','مهندس','طاقم حصار','مسعف','كبش اقتحام','برج حصار']
function armory(){
 for(let [name,ar,desc,arDesc,wood,stone,jobs] of trades){
  names.push(name);descriptions.push(desc);costs.push([0,wood,stone]);labor.push(jobs);sizes.push(99);health.push(170+stone*5)
 }
 troopNames.push(...extraNames)
 for(let t of types.slice(3)){trainCost.push([t[5],t[6],0,4,0,t[7]]);marchSpeeds.push(t[4])}
}
function produceGoods(g,red,h,s,count){
 const v=h.crafts??={animals:0,hops:0,ale:0,bows:0,armor:0}
 v.animals+=count(17)
 let meat=Math.min(v.animals,count(18));v.animals-=meat;s[3]+=meat*14
 v.hops+=count(19)
 let beer=Math.min(v.hops,count(20));v.hops-=beer;v.ale+=beer
 let poured=Math.min(count(21),v.ale);v.ale-=poured;s[0]+=poured*7
 s[5]+=Math.min(count(10),count(22))*4
 let bows=Math.min(Math.floor(s[1]/2),count(23),Math.max(0,12-v.bows));v.bows+=bows;s[1]-=bows*2
 let armor=Math.min(s[5],count(24),Math.max(0,12-v.armor));v.armor+=armor;s[5]-=armor
 s[1]+=count(25)*3;s[3]+=count(31)*4;s[7]+=count(31)
 v.crime=g.config?Math.max(0,Math.floor(s[6]/20)-count(32)*3):0
 s[0]=Math.max(0,s[0]-v.crime)
 return poured*9+count(27)*3
}
function support(g){
 for(let b of g.b)if(b.k===28&&b.active)for(let u of g.u)if(u.red===b.red&&dist(u,b)<230)u.hp=Math.min(u.max,u.hp+6)
 for(let u of g.u)if(u.kind>=14&&u.kind<=16){
  if(u.kind===16){
   let v=g.u.find(v=>v.red===u.red&&v.hp<v.max&&dist(u,v)<132)
   if(v)v.hp=Math.min(v.max,v.hp+9)
  }else if(u.kind===14){
   let b=g.b.find(b=>b.red===u.red&&b.hp<b.max&&edge(u,b)<110)
   if(b)b.hp=Math.min(b.max,b.hp+8)
  }else for(let v of g.u)if(v.red===u.red&&(v.kind===2||v.kind>=17)&&dist(u,v)<130)v.wait-=.4
 }
}
function damageFor(u,t){
 let k=u.kind,amount=types[k][2]
 if(t.k!=null)amount=({2:92,6:48,17:154,18:25})[k]||amount
 if([4,5].includes(k)&&[9,10,11,13].includes(t.kind))amount*=2.5
 if([9,11,13].includes(k)&&u.speed>75)amount*=1.65
 if(t.armor&&k!==8)amount*=.8
 return amount
}
const rivalDrafts=[[5,1,8,0,2],[7,3,0,1,2],[9,4,10,0,2],[0,8,6,1,17],[1,9,4,7,2],[3,3,4,0,2],[4,1,16,0,2],[5,8,11,1,2]]
function rivalPlan(g,plan){
 if(!g.config)return plan
 const order=[[9,3,15],[7,7,14],[8,1,8],[10,3,8],[1,9,8],[1,14,8],[14,7,11],[8,10,9]][g.lord]
 return [...plan.slice(0,4),...order,...plan.slice(4)]
}
