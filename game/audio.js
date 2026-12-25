'use strict'
function volumePref(key,fallback){
 const raw=readPref(key,'')
 const value=Number(raw)
 return raw.trim()&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback
}
let musicGain,effectGain,musicVol=volumePref('hart.music',60),effectVol=volumePref('hart.effects',80)
let audio,mix,sound=readPref('hart.sound')!=='off'
const activeEffects=new Set()
let musicSession
function stopEffects(){
 for(const node of activeEffects){node.stop();node.disconnect()}
 activeEffects.clear()
}
async function pauseAudio(){
 if(!audio)return
 // Silence immediately even if the browser refuses or delays suspension.
 mix.gain.value=0;stopEffects()
 try{await audio.suspend()}catch{}
}
async function wake(){
 if(!sound||document.hidden)return
 const Context=window.AudioContext||window.webkitAudioContext
 if(!Context)return
 if(!audio){
  try{audio=new Context()}catch{return}
  mix=audio.createGain();mix.connect(audio.destination)
  musicGain=audio.createGain();musicGain.connect(mix);musicGain.gain.value=musicVol/100
  effectGain=audio.createGain();effectGain.connect(mix);effectGain.gain.value=effectVol/100
 }
 const resume=audio.state!=='running'||mix.gain.value===0
 mix.gain.value=.38
 if(resume){
  // A gesture can retry after an interruption or a blocked page restore.
  try{await audio.resume()}catch{return}
 }
 if(sound&&!document.hidden)startScore()
}
function setVolume(channel,value){
 if(channel==='music'){
  musicVol=value
  if(musicGain)musicGain.gain.value=value/100
  if(value)startScore();else stopScore()
 }else{
  effectVol=value
  if(effectGain)effectGain.gain.value=value/100
  if(!value)stopEffects()
 }
 storePref('hart.'+channel,value)
}
function play(hz,duration,volume,wave='sine',after=0,end=hz){
 if(!sound||!effectVol||!audio||document.hidden||audio.state!=='running')return
 let t=audio.currentTime+after,os=audio.createOscillator(),env=audio.createGain()
 os.type=wave;os.frequency.value=hz;os.frequency.exponentialRampToValueAtTime(end,t+duration)
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+Math.min(.05,duration*.15));env.gain.exponentialRampToValueAtTime(.0001,t+duration)
 activeEffects.add(os);os.onended=()=>activeEffects.delete(os)
 os.connect(env);env.connect(effectGain);os.start(t);os.stop(t+duration)
}
function cue(kind){
 if(kind==='attack'){for(let i=0;i<3;i++){play(146.83,1.7,.21,'triangle',.45*i);play(220,1.3,.1,'sawtooth',.45*i)}}
 else if(kind==='build'){for(let i=0;i<3;i++){play(210,.15,.23,'triangle',i*.12,52);play(915,.14,.04,'sine',i*.12,710)}}
 else if(kind==='win'||kind==='lost'){(kind==='win'?[294,370,440,587,740]:[294,220,196,147]).forEach((f,i)=>play(f,2,.18,'triangle',i*.2))}
 else {play(650,.1,.08,'triangle',0,370);play(175,.14,.15,'sine',0,50)}
}
async function loadTrack(name,session){
 // Treat the codec hint as a preference. Actual decoding decides support.
 const formats=document.createElement('audio').canPlayType('audio/ogg; codecs="vorbis"')?['ogg','mp3']:['mp3','ogg']
 for(const ext of formats){
  if(session!==musicSession)return
  try{
   const path='assets/'+name+'.'+ext
   const response=await fetch(typeof bundle==='undefined'?path:bundle[path],{signal:session.controller.signal})
   if(!response.ok)continue
   const bytes=await response.arrayBuffer()
   if(session!==musicSession)return
   const buffer=await new Promise((resolve,reject)=>{
    // Some WebKit versions provide only the callback interface.
    audio.decodeAudioData(bytes,resolve,reject)?.then(resolve,reject)
   })
   if(session!==musicSession)return
   const source=audio.createBufferSource(),level=audio.createGain()
   source.buffer=buffer;source.loop=true;level.gain.value=0
   source.connect(level);level.connect(musicGain);source.start()
   return {source,level,ext}
  }catch{
   // One missing file or unsupported decoder must not disable the other track.
  }
 }
}
function updateScore(){
 if(!musicSession||!sound||document.hidden)return
 const {tracks}=musicSession
 if(!tracks.length)return
 let next=g.end?-1:g.spottedRaid?1:0
 if(next>=0&&!tracks[next])next=tracks[1-next]?1-next:-1
 if(next===musicSession.current)return
 musicSession.current=next
 tracks.forEach((track,i)=>track?.level.gain.setTargetAtTime(i===next?.55:0,audio.currentTime,.56))
}
async function startScore(){
 if(!audio||!musicVol||!sound||document.hidden||musicSession)return
 const session=musicSession={controller:new AbortController(),current:-1,tracks:[]}
 // Sequential decoding bounds peak memory on phones. Keep each finished source
 // reachable so zero volume can stop it even while the second file is loading.
 for(const name of ['marches','siege']){
  const track=await loadTrack(name,session)
  if(session!==musicSession){stopTrack(track);return}
  session.tracks.push(track)
  updateScore()
 }
}
function stopTrack(track){
 if(!track)return
 track.source.stop();track.source.disconnect();track.level.disconnect()
}
function stopScore(){
 if(!musicSession)return
 musicSession.controller.abort()
 musicSession.tracks.forEach(stopTrack)
 musicSession=null
}
let lastHit=-1
function combatSound(kind,attacker,target){
 if(!audio||!sound||!effectVol||audio.currentTime-lastHit<.16)return
 if(!inView(attacker,0)&&!inView(target,0))return
 lastHit=audio.currentTime
 if(kind===2)play(145,.4,.32,'triangle',0,32)
 else if(kind===1)play(980,.085,.045,'sine',0,320)
 else {play(573,.15,.075,'triangle',0,270);play(1480,.18,.02,'square',.01,1250)}
}
