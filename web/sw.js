const cacheName='hartvale-frontier-v2'
const files=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./land.js','./landscape.js','./controls.js','./assets/march.webp','./assets/frontier.webp','./assets/grass.webp','./app.js','./sim.js','./audio.js','./render.js','./style.css','./assets/valley.webp','./assets/people.webp','./assets/village.webp','./assets/icons.webp','./assets/cinzel.ttf','./assets/marches.ogg','./assets/siege.ogg']
const urls=new Set(files.map(file=>new URL(file,self.registration.scope).href))
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(files)
 await self.skipWaiting()
})()))
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith('hartvale-')&&key!==cacheName)await caches.delete(key)
 await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
 if(event.request.method!=='GET'||!urls.has(event.request.url))return
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  return await cache.match(event.request,{ignoreVary:true})||fetch(event.request)
 })())
})
