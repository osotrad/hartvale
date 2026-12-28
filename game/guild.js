'use strict'
// Label, Arabic label, effect, Arabic effect, timber, stone, labour.
const trades=[
 ['Pig farm','حظيرة خنازير','Raises livestock','تنتج الماشية',24,0,1],
 ['Butcher','جزّار','Livestock to 14 food','يحوّل الماشية إلى 14 طعامًا',22,6,1],
 ['Hop garden','حقل الجنجل','Produces hops','ينتج الجنجل',20,0,1],
 ['Brewery','مخمرة','Hops to ale','تحوّل الجنجل إلى شراب',24,8,1],
 ['Tavern','حانة','Ale to gold and loyalty','تزيد الذهب والولاء مقابل الشراب',35,6,1],
 ['Iron mine','منجم حديد','Each level boosts one fueled smithy batch by 4 steel and supports a forge.','يدعم كل مستوى المسبك ويضيف 4 وحدات فولاذ لدفعة حدادة واحدة استهلكت الخشب.',35,12,2],
 ['Fletcher','صانع أقواس','Turns timber into spare bows','يحوّل الخشب إلى أقواس احتياطية',27,0,1],
 ['Armourer','صانع دروع','Steel into armour for new infantry','يصنع دروع المشاة من الفولاذ',30,14,1],
 ['Stockpile','مستودع','Adds 3 timber per harvest','يضيف 3 خشب في كل حصاد',32,6,1],
 ['Granary','صومعة','Reduces food waste by 2','تقلّل استهلاك الطعام بمقدار وحدتين',24,5,1],
 ['Well','بئر','Raises target loyalty by 3 per level.','ترفع الولاء المستهدف 3 نقاط لكل مستوى.',14,9,0],
 ['Healer','دار علاج','Heals 6 health per second within 230 paces.','تعيد للمصابين 6 نقاط صحة في الثانية ضمن 230 خطوة.',28,12,2],
 ['Round tower','برج دائري','Long-range defence','دفاع بعيد المدى',20,46,2],
 ['Wooden tower','برج خشبي','Cheap short-range defence','دفاع قريب المدى قليل التكلفة',34,0,1],
 ['Apiary','منحل','Honey for food and honour','ينتج العسل للطعام والشرف',18,5,1],
 ['Court','دار القضاء','Prevents up to 3 gold in tax losses per level each harvest.','تمنع خسارة ما يصل إلى 3 قطع ذهبية من الضرائب لكل مستوى في كل حصاد.',42,32,2],
 ['Stables','إسطبل','Speeds up all mounted troops, including scouts and horse archers.','يسرّع تدريب كل الفرسان، بمن فيهم الكشّافة والرماة الخيّالة.',36,10,1],
 ['Archery range','ميدان الرماية','Speeds up longbows, archers and crossbowmen on foot.','يسرّع تدريب رماة القوس الطويل والرماة ورماة النشّاب المشاة.',34,6,1],
 ['Forge','مسبك','Each level paired with a mine level turns 1 timber into 3 steel.','كل مستوى يقابله مستوى منجم يحوّل وحدة خشب إلى 3 وحدات فولاذ.',40,15,2],
 ['Siege workshop','ورشة حصار','Speeds up the seven siege engines only. Crews get no bonus.','تسرّع تجهيز آلات الحصار السبع دون طواقمها.',54,24,2],
 ['Caravan post','محطة قوافل','Adds 25% cart speed per level, up to 75% total.','تزيد سرعة العربات 25٪ لكل مستوى بحد أقصى 75٪ إجمالًا.',37,10,1],
 ['Treasury','بيت المال','Adds 5 gold per matched treasury and market level.','يضيف 5 قطع ذهبية لكل مستوى من بيت المال يقابله مستوى من السوق.',50,26,2],
 ['Monastery','دير','Two honour per harvest','نقطتا شرف في كل حصاد',32,37,1],
 ['Fairground','ساحة الاحتفالات','Each level spends 2 gold to raise target loyalty by 14.','ينفق كل مستوى قطعتين ذهبيتين لرفع الولاء المستهدف 14 نقطة.',42,6,2],
 ['Citadel','حصن','Fires at range 290, adds 8 army slots','مدى الرمي 290 ويضيف 8 مقاعد للجيش',50,82,3],
 ['Sheep farm','مزرعة أغنام','Produces wool','تنتج الصوف',24,0,1],
 ['Weaver','نسّاج','Turns wool into cloth','يحوّل الصوف إلى قماش',29,6,1],
 ['Bazaar','بازار','Cloth into 14 gold and honour','يحوّل القماش إلى 14 ذهبًا وشرف',42,12,1],
 ['Warehouse','مخزن تجاري','Accepts all deliveries','يستقبل جميع الشحنات',52,20,1],
 ['Guard post','مقر الحرس','Fires arrows and prevents up to 1 gold in tax losses per level each harvest.','يطلق السهام ويمنع خسارة قطعة ذهبية من الضرائب لكل مستوى في كل حصاد.',19,10,1],
 ['Infirmary','مستشفى','Heals 6 health per second within 420 paces.','يعيد للمصابين 6 نقاط صحة في الثانية ضمن 420 خطوة.',38,29,2]
]
// HP, reach, strike, cooldown, speed, gold, timber, steel, seconds, art index
const types=[
 [120,31,16,.92,72,18,0,0,4,-1],[70,177,11,1.18,75,22,6,0,5,-1],[145,278,20,2.65,49,46,26,6,9,-1],
 [72,28,9,1,78,9,0,0,3,0],[100,52,17,1.1,72,17,5,0,4,1],[120,67,19,1.25,62,22,9,0,5,2],[140,34,31,1.4,66,26,0,1,6,3],
 [60,135,8,.76,85,15,4,0,4,4],[86,186,26,1.94,64,27,5,1,6,5],[85,34,10,.88,137,26,0,0,4,6],
 [90,140,12,1.14,120,36,8,0,6,7],[180,36,26,1.17,109,42,0,3,7,8],[220,37,29,1.2,60,43,0,4,8,9],
 [260,42,34,1.29,94,65,0,6,10,10],[90,29,10,1,76,22,6,0,5,11],[105,30,11,1.05,68,21,5,0,5,12],[74,26,5,1.2,84,29,0,0,6,13],
 [350,43,8,2,46,42,35,2,9,14],[420,148,15,1.06,37,62,46,3,12,15],
 [162,362,24,4,32,85,52,7,15,0],[135,247,44,2.5,53,47,30,3,9,1],[185,38,6,1.5,53,28,33,0,6,2],[380,27,4,1,44,26,32,1,7,3]]
const extraNames=['Militia','Spearman','Pikeman','Axeman','Archer','Crossbowman','Scout','Horse archer','Knight','Royal guard','Heavy knight','Engineer','Siege crew','Medic','Battering ram','Siege tower','Trebuchet','Ballista','Assault ladder','Mantlet']
const extraArabic=['ميليشيا','رمّاح','حامل حربة','محارب بالفأس','رامٍ','رامي نشّاب','كشّاف','رامٍ خيّال','فارس','حارس ملكي','فارس مدرّع','مهندس','طاقم حصار','مسعف','كبش اقتحام','برج حصار','منجنيق ثقيل','عرّادة','سلم اقتحام','ساتر متحرك']
// The keys are persisted unit kinds in recruitment order. Keep the role
// on the type so existing saves and new armies use the same rules.
const siegeRoles=new Map([
 [2,'breach'],[17,'breach'],[18,'ranged'],[19,'breach'],
 [20,'ranged'],[21,'ladder'],[22,'cover']
])
const siegeKinds=[...siegeRoles.keys()]
const armoredInfantry=new Set([0,3,4,5,6,12])
// Keep armour already issued in older saves. Crossbow bolts pierce it.
const armorFactor=(target,kind)=>target.armor&&kind!==8 ? .8 : 1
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
 let bows=Math.min(Math.floor(s[1]/2),count(23),Math.max(0,12-v.bows));v.bows+=bows;s[1]-=bows*2
 s[1]+=count(25)*3;s[3]+=count(31)*4;s[7]+=count(31)
 v.wool=(v.wool||0)+count(42)
 let cloth=Math.min(v.wool,count(43));v.wool-=cloth;v.cloth=(v.cloth||0)+cloth
 let luxury=Math.min(v.cloth,count(44));v.cloth-=luxury
 // Keep the existing timber order: bows, stockpile income, forge, smithy.
 // A mine boosts only complete smithy batches that actually consumed fuel.
 const mines=count(22),forge=Math.min(count(35),mines,s[1])
 s[1]-=forge
 const smithy=Math.min(count(10),Math.floor(s[1]/2))
 s[1]-=2*smithy
 s[5]+=4*Math.min(smithy,mines)
 // Armourers may use the mine bonus immediately. Ordinary metal arrives after them.
 const armor=Math.min(s[5],count(24),Math.max(0,12-v.armor))
 v.armor+=armor;s[5]-=armor
 s[5]+=3*forge+2*smithy
 let fair=Math.min(Math.floor(s[0]/2),count(40))
 s[0]+=luxury*14+Math.min(count(38),count(7))*5-2*fair;s[7]+=luxury+2*count(39)
 v.crime=g.config?Math.max(0,Math.floor(s[6]/20)-count(32)*3-count(46)):0
 s[0]=Math.max(0,s[0]-v.crime)
 // Keep recipe order and quantities unchanged. A workshop with no
 // inputs has nothing for its worker to carry this harvest.
 const batches={10:smithy,17:count(17),18:meat,19:count(19),20:beer,22:mines,23:bows,24:armor,31:count(31),35:forge,42:count(42),43:cloth}
 for(const b of g.b)if(b.red===red&&b.active&&batches[b.k]>0){
  handDelivery(g,b,[17,18,19,20,31].includes(b.k)?3:1)
  batches[b.k]-=b.lv
 }
 return fair*14+poured*9+count(27)*3
}
function support(g){
 // Each engine can receive one reload assist per simulated second.
 const assisted=new Set()
 for(let b of g.b)if([28,47].includes(b.k)&&b.active)for(let u of g.u)if(u.red===b.red&&dist(u,b)<(b.k===47?420:230))u.hp=Math.min(u.max,u.hp+6)
 for(let u of g.u)if(u.kind>=14&&u.kind<=16||u.kind===21||u.kind===22){
  if(u.kind===16){
   let v=g.u.find(v=>v.red===u.red&&v.hp<v.max&&dist(u,v)<132)
   if(v)v.hp=Math.min(v.max,v.hp+9)
  }else if(u.kind===14){
   let b=g.b.find(b=>b.red===u.red&&b.hp<b.max&&edge(u,b)<110)
   if(b)b.hp=Math.min(b.max,b.hp+8)
  }else if(u.kind===22){
   for(let v of g.u)if(v.red===u.red&&dist(u,v)<98)v.cover=g.t+1.1
  }else if(u.kind===21){
   for(let b of g.b)if(b.red!==u.red&&b.k===16&&edge(u,b)<65)b.climbed=g.t+1.2
  }else if(u.hp>0)for(let v of g.u){
   if(v.red!==u.red||v.hp<=0||v.wait<=0||!siegeRoles.has(v.kind)||assisted.has(v))continue
   if(dist(u,v)<130){
    v.wait=Math.max(0,v.wait-.4)
    assisted.add(v)
   }
  }
 }
}
function damageFor(u,t){
 let k=u.kind,amount=types[k][2]
 if(t.k!=null)amount=({2:92,6:48,17:154,18:25,19:185,20:54,21:41})[k]||amount
 if([4,5].includes(k)&&[9,10,11,13].includes(t.kind))amount*=2.5
 if([9,11,13].includes(k)&&u.speed>75)amount*=1.65
 return amount*armorFactor(t,k)
}
const rivalDrafts=[[5,1,8,0,2],[7,3,0,1,2],[9,4,10,0,2],[0,8,6,1,17],[1,9,4,7,2],[3,3,4,0,2],[4,1,16,0,2],[5,8,11,1,2]]
function rivalPlan(g,plan){
 if(!g.config)return plan
 const order=[[9,3,15],[7,7,14],[8,1,8],[10,3,8],[1,9,8],[1,14,8],[14,7,11],[8,10,9]][g.lord]
 return [...plan.slice(0,4),...order,...plan.slice(4)]
}
