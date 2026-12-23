// Serve both packaged versions at one local origin so the browser really updates its offline cache.
// Prepare the prior release as described in README.md. No live player data is used.
const {chromium}=require('playwright')
const {createServer}=require('node:http')
const {readFileSync,existsSync}=require('node:fs')
const {extname}=require('node:path')
const assert=require('node:assert/strict')
let directory='work/prior/dist/site'
const mime={'.html':'text/html','.js':'text/javascript','.css':'text/css','.webmanifest':'application/manifest+json','.ttf':'font/ttf','.webp':'image/webp','.png':'image/png','.ogg':'audio/ogg'}
const server=createServer((req,res)=>{
 const file=req.url==='/'?'/index.html':req.url
 if(!/^\/[a-z0-9_./-]+$/i.test(file)||file.includes('..')||!mime[extname(file)]||!existsSync(directory+file)){
  res.writeHead(404);res.end();return
 }
 res.writeHead(200,{'Content-Type':mime[extname(file)],'Cache-Control':'no-store'})
 res.end(readFileSync(directory+file))
})
;(async()=>{
 assert(existsSync(directory+'/sw.js'),'Build the previous version first')
 const browser=await chromium.launch({executablePath:process.env.CHROMIUM||'/usr/bin/chromium',args:['--no-sandbox']})
 try{
  await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
  const page=await browser.newPage({viewport:{width:915,height:440},isMobile:true,hasTouch:true,locale:'ar-EG'})
  const errors=[]
  page.on('pageerror',e=>errors.push(e.message))
  page.setDefaultTimeout(16000)
  const tap=a=>page.locator('button[data-a="'+a+'"]:visible').last().tap()
  const ready=()=>page.waitForFunction(()=>document.getElementById('loading').hidden&&navigator.serviceWorker.controller!==null)
  await page.goto('http://127.0.0.1:'+server.address().port+'/')
  await ready()
  assert(await page.evaluate('arabic && typeof filterCompany==="undefined"'))
  await tap('story');await tap('mission:1');await tap('deploy')
  await page.keyboard.press('Control+a')
  await page.tap('[data-team="1"]')
  await tap('menu');await tap('saves');await tap('writeslot:0')
  const snapshot=await page.evaluate('localStorage.getItem(profileKey()+"slot0")')
  assert.equal(JSON.parse(snapshot).groups[1].length,3)
  directory='dist/site'
  await page.evaluate(async()=>{
   const reg=await navigator.serviceWorker.ready
   const changed=new Promise(resolve=>navigator.serviceWorker.addEventListener('controllerchange',()=>resolve(),{once:true}))
   await reg.update()
   await Promise.race([changed,new Promise((_,reject)=>setTimeout(()=>reject(Error('No worker upgrade')),15000))])
  })
  await page.context().setOffline(true)
  await page.reload();await ready()
  assert(await page.evaluate('dialog==="menu"&&arabic&&g.config.mission===1&&g.groups[1].length===3'))
  assert.equal(await page.evaluate('localStorage.getItem(profileKey()+"slot0")'),snapshot)
  await tap('saves');await tap('loadslot:0')
  await page.tap('[data-team="1"]')
  await tap('filter:1');await tap('hold');await tap('filter:-1')
  assert(await page.evaluate('arabic && picked.size===3 && chosen().every(u=>(u.cmd==="hold")===(u.kind===1))'))
  assert.deepEqual(errors,[])
  console.log('Offline v0.3.0 upgrade preserved Arabic, current campaign, manual slot and squad. Independent orders passed.')
 }finally{
  server.close();await browser.close()
 }
})().catch(e=>{console.error(e);process.exitCode=1})
