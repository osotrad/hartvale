'use strict'
let profile=Number(readPref('hart.profile','1'))||1
const profileKey=()=> 'hart.3.'+profile+'.'
function readData(k,def){try{return JSON.parse(readPref(k,'null'))??def}catch{return def}}
function progressBook(){
 return Object.assign({stars:{},times:{},choices:{},land:[],perks:[],crowns:[],records:{},cycle:0},readData(profileKey()+'book',{}))
}
let book=progressBook(),lastArchive=0
function saveBook(){
 if(!storePref(profileKey()+'book',JSON.stringify(book)))notice('Local save unavailable')
}
function decodeState(s){
 if(!s?.b?.some(b=>b.k===0)||!Array.isArray(s.u)||!s.stock||s.config&&!regions[s.config.map])return null
 // Profiles saved before the frontier release always used the original valley.
 if(s.config)s.config.layout??=0
 selectRegion(s.config?.map||0,s.config?.rivals||1+Object.keys(s.allies||{}).length,s.config?.layout||0,!!s.config?.fortified)
 return Object.assign(new Realm(s.mode),s)
}
function restore(){
 const state=readData(profileKey()+'current',null)
 let restored=decodeState(state)
 if(!restored&&state)for(let j=0;j<3&&!restored;j++){
  let k=(Number(readPref(profileKey()+'rotation','0'))+2-j)%3
  restored=decodeState(readData(profileKey()+'slot'+(10+k),null))
 }
 if(!restored&&profile===1)restored=decodeState(readData('hart.frontier.1',null))
 if(restored)return restored
 selectRegion(0);return new Realm()
}
function save(){
 if(!g||!g.started)return
 try{
  const state=JSON.stringify(g)
  if(!storePref(profileKey()+'current',state))throw Error()
  if(!dialog&&!g.end&&g.t-lastArchive>=45){
   lastArchive=g.t
   const slot=Number(readPref(profileKey()+'rotation','0'))%3
   if(storePref(profileKey()+'slot'+(10+slot),state))storePref(profileKey()+'rotation',slot+1)
  }
 }catch{notice('Local save unavailable')}
}
function result(){
 const cfg=g.config
 if(!cfg||g.recorded)return
 g.recorded=true
 let n=cfg.mission,won=g.end==='Victory'
 if(cfg.mode===2)book.records.survival=Math.max(book.records.survival||0,g.wave-Number(g.raid))
 if(!n&&won)book.records[cfg.mode]=(book.records[cfg.mode]||0)+1
 if(cfg.mode===6){
  if(won&&!book.land.includes(cfg.map))book.land.push(cfg.map)
  book.claims=[...new Set([...(book.claims||[]),...book.land])]
  if(!won)book.land.pop()
 }
 if(won&&n){
  g.stars=1+missions[n].slice(6).filter(id=>progress(g,id).done).length
  book.honours??={}
  book.honours[n]=Math.max(book.honours[n]||0,g.stars)
  book.stars[n]=Math.max(book.stars[n]||0,g.stars)
  book.times[n]=Math.min(book.times[n]||Infinity,Math.ceil(g.t))
 }
 saveBook()
}
function isLocked(n){
 return n>1&&(!book.stars[n-1]||[9,19].some(i=>n>i&&book.choices[i]===undefined))
}
const perks=[['Stewardship · stores','الإدارة · مؤن'],['Warfare · archer','الحرب · رامٍ'],['Engineering · stone and steel','الهندسة · حجر وفولاذ']]
const coronation=[
 ['The People’s King','ملك الشعب','A shepherd takes the first seat on your council. No village will pay for the court’s wars without a vote.','يجلس راعٍ في أول مقاعد مجلسك. لن تموّل قرية حروب البلاط دون تصويت.'],
 ['The Iron Crown','التاج الحديدي','You melt the five seals into one. The roads are safe again, but no banner may fly above your own.','تصهر الأختام الخمسة في ختم واحد. عادت الطرق آمنة، لكن لا راية تعلو رايتك.'],
 ['The United Kingdom','المملكة المتحدة','Cedric returns the broken crown to its box. The houses swear their oath to one another and elect you to keep the peace.','يعيد سيدريك التاج المكسور إلى صندوقه. تتعاهد البيوت وتنتخبك لحفظ السلام.']]
function endings(){
 let a=book.choices[9],b=book.choices[19]
 return [0,1,2].filter(i=>i===0?(!a||!b):i===1?(a||b):!a&&!b)
}
const label=a=>L(a[0],a[1])
const titleOf=s=>s.config?.mission?label(missions[s.config.mission]):s.config?label(games[s.config.mode]):tr(modes[s.mode][0])
function goalText(id,state=g){
 const {v,need,key,done}=progress(state,id)
 let t=label(objectiveLabels[key])
 if(need>1)t+=' · '+Math.min(need,v)+' / '+need
 if(id==='escort')t+=' · '+(g.count(7)?Math.floor(clamp((g.wagon.x-930)/(g.estates[1].x-946),0,1)*100)+'%':L('Build a market','ابنِ سوقًا'))
 if(id==='wealth')t+=' · '+clock(720-g.t)
 if(id==='skirmish')t+=' · '+Math.floor(g.domination)+' / 60'
 if(id==='endless')t+=' · '+g.wave
 return (done?'✓ ':'')+t
}
const banners=['#3189de','#078474','#9533cc','#da9220']
function achievements(){
 let all=[]
 for(let n=1;n<=24;n++){
  let entry=label(missions[n]),stars=Math.max(book.stars[n]||0,book.honours?.[n]||0)
  all.push([entry+' · '+L('Victory','النصر'),stars>=1])
  all.push([entry+' · ★★★',stars===3])
 }
 for(let i=0;i<12;i++)all.push([label(regions[i])+' · '+L('Governor','الحاكم'),book.land.includes(i)||book.claims?.includes(i)])
 return all
}
function bannerColor(){return banners[book.banner||0]}
