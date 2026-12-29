'use strict'
let profile=Number(readPref('hart.profile','1'))||1
const profileKey=()=> 'hart.3.'+profile+'.'
// Large saves share repeated keys and route fragments. Store a literal or a
// distance/length pair. Limit references to complete earlier strings, so that
// the decoder can copy a whole span without changing any numeric precision.
function packSave(raw){
 if(raw.length<12288||raw.length>8388608||/[\u8000-\uffff]/.test(raw))return raw
 const positions=new Int32Array(32768)
 let output='HV1:'+raw.length+':',i=0,start=0
 while(i+4<=raw.length){
  const hash=(raw.charCodeAt(i)*997+raw.charCodeAt(i+1)*131+raw.charCodeAt(i+2)*17+raw.charCodeAt(i+3))&32767
  const j=positions[hash]-1,d=i-j
  positions[hash]=i+1
  let n=0
  if(j>=0&&d<=16383)while(n<d&&n<255&&i+n<raw.length&&raw[i+n]===raw[j+n])n++
  if(n<4){i++;continue}
  output+=raw.slice(start,i)+String.fromCharCode(32768+d,32+n)
  i+=n;start=i
 }
 output+=raw.slice(start)
 return output.length<raw.length?output:raw
}
function unpackSave(data){
 if(!data.startsWith('HV1:'))return data
 const sep=data.indexOf(':',4),size=Number(data.slice(4,sep))
 if(!Number.isInteger(size)||size<=0||size>8388608||sep<5)throw Error('Invalid snapshot size')
 const units=new Uint16Array(size)
 let pos=0
 for(let i=sep+1;i<data.length;i++){
  const value=data.charCodeAt(i)
  if(value<32768){units[pos++]=value;continue}
  const offset=value-32768,n=data.charCodeAt(++i)-32
  if(offset>pos||!(n>=4&&n<=255&&n<=offset))throw Error('Invalid snapshot')
  units.copyWithin(pos,pos-offset,pos-offset+n);pos+=n
 }
 if(pos!==size)throw Error('Incomplete snapshot')
 let text=''
 for(let i=0;i<size;i+=8192)text+=String.fromCharCode(...units.subarray(i,i+8192))
 return text
}
function readData(k,def){
 try{return JSON.parse(unpackSave(readPref(k,'null')))??def}catch{return def}
}
// A small expendable reserve lets progression commit even when the next
// snapshot does not fit. Never remove a player's manual or rotating saves.
const reserveKey=()=>profileKey()+'reserve'
function reserveSpace(){
 if(!readPref(reserveKey()))storePref(reserveKey(),' '.repeat(8192))
}
function writeRecord(name,raw){
 const data=packSave(raw)
 if(data!==raw&&unpackSave(data)!==raw)return false
 const write=()=>storePref(profileKey()+name,data)
 if(write())return true
 if(name==='book'){
  try{localStorage.removeItem(reserveKey())}catch{}
  if(write())return true
 }
 // Recovery for profiles migrated from a large, uncompressed collection.
 for(let i=10;i<=12;i++){
  const key=profileKey()+'slot'+i,old=readPref(key,'')
  if(!old.startsWith('{')||old.length<12288)continue
  const packed=packSave(old)
  if(packed!==old&&unpackSave(packed)===old&&storePref(key,packed)&&write())return true
 }
 return false
}
let pendingBook=false,pendingMatch=false,pendingSlot=null,pendingAuto=false
function unsaved(){return pendingBook||pendingMatch||pendingSlot!==null||pendingAuto}
function saveIndicator(){
 const bar=$('saveStatus')
 bar.hidden=!unsaved()
 if(bar.hidden)return
 bar.querySelector('span').textContent=pendingBook?L('Campaign not saved','لم تُحفظ الحملة'):pendingSlot?L('Slot not saved','لم تُحفظ الخانة'):pendingMatch?L('Match not saved','لم تُحفظ المعركة'):L('Checkpoint not saved','لم تُحفظ نقطة الاستعادة')
 bar.querySelector('button').textContent=L('Retry','إعادة المحاولة')
}
// A confirmation authorizes one exact manual snapshot in one profile.
let deletion=null
function manualCopy(i){
 if(!Number.isInteger(i)||i<0||i>=10||pendingSlot?.i===i)return null
 const key=profileKey()+'slot'+i,raw=readPref(key)
 return raw==null?null:{key,i,raw}
}
function removeManual(copy){
 const current=manualCopy(copy.i)
 if(!current||current.key!==copy.key||current.raw!==copy.raw)return false
 try{
  localStorage.removeItem(current.key)
  return localStorage.getItem(current.key)===null
 }catch{return false}
}
function saveSlot(i){
 const raw=JSON.stringify(g)
 pendingSlot=writeRecord('slot'+i,raw)?null:{i,raw}
 saveIndicator()
}
function retrySaves(){
 save()
 if(dialog==='cancelwrite'&&!pendingSlot)show('saves')
 else if(dialog==='saves'||dialog==='menu')show(dialog)
 if(!unsaved())notice(L('Game saved','حُفظت اللعبة'))
}
function progressBook(){
 return Object.assign({stars:{},times:{},choices:{},land:[],perks:[],crowns:[],records:{},cycle:0},readData(profileKey()+'book',{}))
}
let book=progressBook(),lastArchive=0
function saveBook(){
 pendingBook=!writeRecord('book',JSON.stringify(book))
 saveIndicator()
 return !pendingBook
}
function validSnapshot(s){
 if(!Array.isArray(s?.b)||!s.b.every(b=>b&&names[b.k])||!s.b.some(b=>b.k===0))return false
 if(!Array.isArray(s.u)||!s.u.every(u=>u&&troopNames[u.kind])||!Array.isArray(s.stock)||s.stock.length<8||!modes[s.mode])return false
 const cfg=s.config
 return !cfg||!!(regions[cfg.map]&&games[cfg.mode]&&(!cfg.mission||missions[cfg.mission]))
}
function decodeState(s){
 if(!validSnapshot(s))return null
 // Profiles saved before the frontier release always used the original valley.
 if(s.config)s.config.layout??=0
 selectRegion(s.config?.map||0,s.config?.rivals||1+Object.keys(s.allies||{}).length,s.config?.layout||0,s.config?.fortified??false)
 const restored=Object.assign(new Realm(s.mode),s)
 restored.restoreTruce()
 for(const group of [restored.carts,restored.haulers])for(const cart of group||[])cart.rev=-1
 if(restored.config?.fog){
  restored.fx=[]
  reveal(restored)
 }
 return restored
}
function restore(){
 const state=readData(profileKey()+'current',null)
 let restored=decodeState(state)
 if(!restored)for(let j=0;j<3&&!restored;j++){
  let k=(Number(readPref(profileKey()+'rotation','0'))+2-j)%3
  restored=decodeState(readData(profileKey()+'slot'+(10+k),null))
 }
 if(!restored&&profile===1)restored=decodeState(readData('hart.frontier.1',null))
 if(restored)return restored
 selectRegion(0);return new Realm()
}
function save(){
 if(pendingBook&&!saveBook())return false
 // Retry the original manual snapshot, even if play continued meanwhile.
 if(pendingSlot&&writeRecord('slot'+pendingSlot.i,pendingSlot.raw))pendingSlot=null
 if(g?.started){
  const raw=JSON.stringify(g)
  pendingMatch=!writeRecord('current',raw)
  if(g.end)pendingAuto=false
  if(!pendingMatch&&!g.end&&(pendingAuto||(!dialog||fieldRunning())&&g.t-lastArchive>=45)){
   const slot=Number(readPref(profileKey()+'rotation','0'))%3
   pendingAuto=!writeRecord('slot'+(10+slot),raw)
   if(!pendingAuto){lastArchive=g.t;storePref(profileKey()+'rotation',slot+1)}
  }
  if(!pendingMatch){storePref(profileKey()+'savedAt',Date.now());reserveSpace()}
 }
 saveIndicator()
 return !unsaved()
}
// The first twelve regions form the war map. Earlier saves belong to war zero.
const provinceCount=12
const provinceResource=i=>i%4
const provinceYield=20
function warTribute(){
 const total=[0,0,0,0]
 for(const i of book.land)total[provinceResource(i)]+=provinceYield
 return total
}
function kingdomUnited(){
 return book.land.length===provinceCount&&regions.slice(0,provinceCount).every((_,i)=>book.land.includes(i))
}
function currentWar(cfg){return (cfg.warId??0)===(book.warId??0)}
function restartWar(){
 if(!kingdomUnited())return false
 // A failed write must leave the completed map intact, even on autosave.
 const next={...book,land:[],warId:(book.warId??0)+1,
  claims:[...new Set([...(book.claims||[]),...book.land])]}
 if(!writeRecord('book',JSON.stringify(next)))return false
 book=next
 return true
}
function result(){
 const cfg=g.config
 if(!cfg||g.recorded)return
 g.recorded=true
 // Old slots remain playable without awarding or removing a new war's land.
 if(cfg.mode===6&&(!currentWar(cfg)||kingdomUnited()))return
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
const perks=[['Stewardship · stores','الإدارة · مؤن'],['Warfare · archer','الحرب · رامٍ'],['Engineering · stone and steel','الهندسة · حجر وفولاذ'],['Patronage · honour','الرعاية · شرف']]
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
function goalText(id,state=g,mark=true){
 const {v,need,key,done}=progress(state,id)
 let t=label(objectiveLabels[key])
 if(need>1)t+=' · '+Math.min(need,v)+' / '+need
 if(id==='escort'){
  const start={x:930,y:center},goal=state.estates[1],w=state.wagon
  const percent=Math.floor(clamp(1-dist(w,goal)/dist(start,goal),0,.99)*100)
  const status={peace:L('Stopped for truce','متوقفة أثناء الهدنة'),market:L('Build a market','ابنِ سوقًا'),waiting:L('Needs escort','تحتاج حراسة'),
   blocked:L('Road blocked','الطريق مغلق'),moving:percent+'%',arrived:'100%'}
  t+=' · '+status[convoyStatus(state)]
 }
 if(id==='wealth')t+=' · '+clock(720-g.t)
 if(id==='skirmish')t+=' · '+Math.floor(g.domination)+' / 60'
 if(id==='endless')t+=' · '+g.wave
 return (mark&&done?'✓ ':'')+t
}
// Preserve the four original indices. The last banner requires all 60 medals.
const banners=['#3189de','#078474','#9533cc','#da9220','#007396','#8c4779','#496730',
 '#5457a9','#b85a22','#247048','#796136','#474f6a','#806310']
const medalCount=()=>achievements().filter(a=>a[1]).length
const patronageCost=20
function achievements(){
 let all=[]
 for(let n=1;n<=24;n++){
  let entry=label(missions[n]),stars=Math.max(book.stars[n]||0,book.honours?.[n]||0)
  all.push([entry+' · '+L('Victory','النصر'),stars>=1])
  all.push([entry+' · ★★★',stars===3])
 }
 for(let i=0;i<provinceCount;i++)all.push([label(regions[i])+' · '+L('Governor','الحاكم'),book.land.includes(i)||book.claims?.includes(i)])
 return all
}
function bannerColor(){return banners[book.banner||0]}
