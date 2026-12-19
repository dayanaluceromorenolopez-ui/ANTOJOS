const cacheName='davuni-shell-1'
const assets=['/','/manifest.webmanifest','/davuni-192.png','/davuni-512.png','/davuni-180.png']
self.addEventListener('install',e=>e.waitUntil((async()=>{
 const cache=await caches.open(cacheName)
 await cache.addAll(assets.map(path=>new Request(path,{cache:'reload'})))
 await self.skipWaiting()
})()))
self.addEventListener('activate',e=>e.waitUntil((async()=>{
 for(const name of await caches.keys())if(name.startsWith('davuni-shell-')&&name!==cacheName)await caches.delete(name)
 await self.clients.claim()
})()))
self.addEventListener('fetch',e=>{
 const r=e.request,url=new URL(r.url)
 if(r.method!=='GET'||url.origin!==self.location.origin||url.search||r.headers.has('authorization'))return
 const path=url.pathname==='/index.html'?'/':url.pathname
 if(!assets.includes(path))return
 e.respondWith((async()=>{
  const cache=await caches.open(cacheName)
  try{
   const res=await fetch(r,{cache:'no-cache'})
   if(res.ok&&!res.redirected&&res.type==='basic'&&(path==='/'||!res.headers.get('content-type')?.includes('text/html'))){
    try{await cache.put(path,res.clone())}catch{}
   }
   if(res.status<500)return res
   return await cache.match(path)||res
  }catch{return await cache.match(path)||Response.error()}
 })())
})
