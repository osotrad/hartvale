// Real decoders, embedded assets and settings controls in an isolated game.
const assert=require('node:assert/strict')
module.exports=async function checkAudio(browser){
 const page=await browser.newPage({viewport:{width:915,height:440},locale:'en-US'})
 try{
  page.setDefaultTimeout(20000)
  const errors=[],external=[]
  page.on('pageerror',e=>errors.push(e.message))
  await page.route('https://hartvale.test/**',r=>{
   if(r.request().url().includes('/assets/'))external.push(r.request().url())
   return r.fulfill({path:'dist/Hartvale.html',contentType:'text/html'})
  })
  await page.goto('https://hartvale.test/index.html')
  const ready=()=>page.waitForFunction(()=>document.getElementById('loading').hidden)
  const click=a=>page.locator('button[data-a="'+a+'"]:visible').last().click()
  await ready()
  // Force a failed OGG decode. The browser must decode both real MP3 files.
  await page.evaluate(()=>{
   const probe=HTMLMediaElement.prototype.canPlayType
   HTMLMediaElement.prototype.canPlayType=function(type){return type.includes('ogg')?'probably':probe.call(this,type)}
   const read=window.fetch
   window.oggAttempts=0
   window.fetch=(path,options)=>{
    if(String(path).startsWith('data:audio/ogg')){
     window.oggAttempts++
     return Promise.resolve(new Response(new Uint8Array([0,1,2,3])))
    }
    return read(path,options)
   }
  })
  await click('volume')
  await page.waitForFunction(()=>musicSession?.tracks.length===2)
  assert.equal(await page.evaluate(()=>window.oggAttempts),2)
  const check=await page.evaluate(()=>musicSession.tracks.map(t=>[t?.ext,t?.source.loop,Math.round(t?.source.buffer.duration)]))
  assert.deepEqual(check,[['mp3',true,83],['mp3',true,35]])
  await click('effects:0')
  assert(await page.evaluate(()=>effectVol===70&&Math.abs(effectGain.gain.value-.7)<1e-5))
  for(let i=0;i<6;i++)await click('music:0')
  assert(await page.evaluate(()=>!musicSession&&musicVol===0&&musicGain.gain.value===0))
  await click('audio')
  assert(await page.evaluate(()=>!sound&&mix.gain.value===0&&!activeEffects.size))
  await page.reload();await ready()
  await click('volume')
  assert(await page.evaluate(()=>!audio&&!sound&&musicVol===0&&effectVol===70))
  await click('audio')
  assert(await page.evaluate(()=>sound&&audio&&!musicSession))
  await click('music:1')
  await page.waitForFunction(()=>musicSession?.tracks.length===2)
  assert(await page.evaluate(()=>musicSession.tracks.every(t=>t?.source.buffer.duration>30)))
  assert.deepEqual(errors,[])
  assert.deepEqual(external,[])
  console.log('Embedded MP3 fallback, real decoding, mute recovery and independent volume passed',browser.browserType().name())
 }finally{await page.close()}
}
if(require.main===module)(async()=>{
 const browser=await require('playwright').webkit.launch()
 try{await module.exports(browser)}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
