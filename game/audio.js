'use strict'
function volumePref(key,fallback){
 const raw=readPref(key,'')
 const value=Number(raw)
 return raw.trim()&&Number.isFinite(value)?Math.max(0,Math.min(100,value)):fallback
}
let musicGain,effectGain,musicVol=volumePref('hart.music',60),effectVol=volumePref('hart.effects',80)
let audio,mix,sound=readPref('hart.sound')!=='off'
function wake(){
 if(!sound||!window.AudioContext)return
 if(!audio){
  audio=new AudioContext()
  mix=audio.createGain();mix.gain.value=.38;mix.connect(audio.destination)
  musicGain=audio.createGain();musicGain.connect(mix);musicGain.gain.value=musicVol/100
  effectGain=audio.createGain();effectGain.connect(mix);effectGain.gain.value=effectVol/100;score()
 }
 if(audio.state==='suspended')audio.resume()
}
function play(hz,duration,volume,wave='sine',after=0,end=hz){
 if(!sound||!audio||audio.state!=='running')return
 let t=audio.currentTime+after,os=audio.createOscillator(),env=audio.createGain()
 os.type=wave;os.frequency.value=hz;os.frequency.exponentialRampToValueAtTime(end,t+duration)
 env.gain.setValueAtTime(.0001,t);env.gain.exponentialRampToValueAtTime(volume,t+Math.min(.05,duration*.15));env.gain.exponentialRampToValueAtTime(.0001,t+duration)
 os.connect(env);env.connect(effectGain);os.start(t);os.stop(t+duration)
}
function cue(kind){
 if(kind==='attack'){for(let i=0;i<3;i++){play(146.83,1.7,.21,'triangle',.45*i);play(220,1.3,.1,'sawtooth',.45*i)}}
 else if(kind==='build'){for(let i=0;i<3;i++){play(210,.15,.23,'triangle',i*.12,52);play(915,.14,.04,'sine',i*.12,710)}}
 else if(kind==='win'||kind==='lost'){(kind==='win'?[294,370,440,587,740]:[294,220,196,147]).forEach((f,i)=>play(f,2,.18,'triangle',i*.2))}
 else {play(650,.1,.08,'triangle',0,370);play(175,.14,.15,'sine',0,50)}
}
async function score(){
 const layers=[]
 try{
  for(let name of ['marches','siege']){
   const response=await fetch('assets/'+name+'.ogg')
   const data=await audio.decodeAudioData(await response.arrayBuffer())
   const source=audio.createBufferSource(),level=audio.createGain()
   source.buffer=data;source.loop=true;level.gain.value=0
   source.connect(level);level.connect(musicGain);source.start()
   layers.push(level)
  }
  let current
  function crossfade(){
   let track=g.end?-1:g.spottedRaid?1:0
   if(current===track)return
   current=track
   layers.forEach((node,i)=>node.gain.setTargetAtTime(track===i?.55:0,audio.currentTime,.56))
  }
  crossfade();setInterval(crossfade,300)
 }catch(err){console.warn('Score unavailable',err)}
}
let lastHit=0
function combatSound(kind){
 if(!audio||!sound||audio.currentTime-lastHit<.16)return
 lastHit=audio.currentTime
 if(kind===2)play(145,.4,.32,'triangle',0,32)
 else if(kind===1)play(980,.085,.045,'sine',0,320)
 else {play(573,.15,.075,'triangle',0,270);play(1480,.18,.02,'square',.01,1250)}
}
