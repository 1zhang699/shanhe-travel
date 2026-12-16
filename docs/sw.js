const root = self.registration.scope
const prefix = 'shanhe-travel-'
const current = prefix + '78bac4049892e4'
const files = ['./','./192.png','./512.png','./qr.png','./manifest.webmanifest'].map(path=>new URL(path,root).href)
self.addEventListener('install', event=>event.waitUntil((async()=>{
  const cache=await caches.open(current)
  await cache.addAll(files.map(url=>new Request(url,{cache:'reload'})))
  await self.skipWaiting()
})()))
self.addEventListener('activate', event=>event.waitUntil((async()=>{
  for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==current)await caches.delete(key)
  await self.clients.claim()
})()))
self.addEventListener('fetch',event=>{
  if(event.request.method!=='GET')return
  const u=new URL(event.request.url)
  u.search='';u.hash=''
  if(u.href===root+'index.html')u.href=root
  if(!files.includes(u.href))return
  event.respondWith(caches.open(current).then(async cache=>(await cache.match(u.href))||fetch(event.request)))
})
