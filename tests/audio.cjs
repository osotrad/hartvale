// Deterministic interruptions and decoder failures that are hard to trigger on demand.
const assert=require('node:assert/strict')
const fs=require('node:fs')
const code=fs.readFileSync('game/audio.js','utf8')
function fixture({pref={},fail=()=>false,pending}={}){
 const files=[],loops=[],effects=[],g={},document={hidden:false,createElement:()=>({canPlayType:()=>'probably'})}
 const gain=()=>({setTargetAtTime(v){this.value=v},setValueAtTime(){},exponentialRampToValueAtTime(){}})
 const node=()=>({connect(){},disconnect(){},start(){},stop(){this.stopped=true}})
 class Context{
  state='running'
  currentTime=1
  createGain(){return {...node(),gain:gain()}}
  createBufferSource(){const src=node();loops.push(src);return src}
  createOscillator(){const os={...node(),frequency:gain()};effects.push(os);return os}
  async suspend(){this.state='suspended'}
  async resume(){this.state='running'}
  decodeAudioData(path,ok,bad){
   if(fail(path))bad(Error('decoder refused input'))
   else if(pending)pending(path,ok)
   else ok(path) // Callback-only WebKit interface.
  }
 }
 const fetch=async path=>{
  files.push(path)
  return {ok:true,arrayBuffer:async()=>path}
 }
 const api=Function('document','window','readPref','storePref','fetch','g','inView',code+`
 return {wake,pauseAudio,updateScore,setVolume,combatSound,cue,
  get ctx(){return audio},get master(){return mix.gain.value},
  get track(){return musicSession?.current},get session(){return musicSession}}
 `)(document,{webkitAudioContext:Context},(k,d)=>pref[k]??d,(k,v)=>pref[k]=v,fetch,g,o=>o.near)
 return {api,g,document,loops,effects,files}
}
const settled=()=>new Promise(r=>setImmediate(r))
module.exports=async function audioTests(){
 {
  const {api,files,loops,g}=fixture({fail:p=>p.endsWith('.ogg')})
  await api.wake();await api.wake();await settled()
  assert.deepEqual(files,['assets/marches.ogg','assets/marches.mp3','assets/siege.ogg','assets/siege.mp3'])
  assert.equal(loops.length,2)
  assert.equal(api.track,0)
  g.spottedRaid=true;api.updateScore();assert.equal(api.track,1)
  g.end='Victory';api.updateScore();assert.equal(api.track,-1)
  api.setVolume('music',0)
  assert(loops.every(o=>o.stopped))
  assert.equal(api.session,null)
 }
 for(const missing of ['marches','siege']){
  const {api,g,loops}=fixture({fail:p=>p.includes(missing)})
  await api.wake();await settled()
  for(const raid of [false,true]){
   g.spottedRaid=raid;api.updateScore()
   assert.equal(api.track,missing==='marches'?1:0)
  }
  assert.equal(loops.length,1)
 }
 {
  const {api,effects,document}=fixture({fail:()=>true})
  await api.wake();await settled()
  assert.equal(api.track,-1)
  api.combatSound(1,{},{})
  assert.equal(effects.length,0)
  api.combatSound(1,{},{near:true})
  assert.equal(effects.length,1)
  document.hidden=true
  api.ctx.suspend=async()=>{throw Error('denied')}
  await api.pauseAudio()
  assert.equal(api.master,0);assert(effects[0].stopped)
  api.cue();assert.equal(effects.length,1)
  document.hidden=false
  api.ctx.state='interrupted'
  api.ctx.resume=async()=>{throw Error('gesture needed')}
  await api.wake()
  delete api.ctx.resume
  await api.wake()
  assert.equal(api.ctx.state,'running')
  api.setVolume('effects',0);api.cue();assert.equal(effects.length,1)
 }
 {
  let finish
  const {api,files,loops}=fixture({pref:{'hart.music':'0'},pending:(path,ok)=>{finish=()=>ok(path)}})
  await api.wake();assert.equal(files.length,0)
  api.setVolume('music',10);await settled()
  const old=api.session
  api.setVolume('music',0);finish();await settled()
  assert(old.controller.signal.aborted)
  assert.equal(loops.length,0)
  assert.equal(files.length,1)
 }
 console.log('Audio interruption, codec fallback, surviving tracks, remote combat and zero volume passed')
}
if(require.main===module)module.exports().catch(e=>{console.error(e);process.exitCode=1})
