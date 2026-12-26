const current='yushi-online-play-1.1'
const previous=['yushi-online-play-fast1','yushi-online-play-v1']
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()))
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(current)
  const path=req.url.slice(self.registration.scope.length).split('?')[0]
  if(path==='files.json')return fetch(req)
  const key=path||'index.html'
  if(req.mode==='navigate'){
   try{const response=await fetch(req);if(response.ok)return response}catch{}
  }
  let hit=await cache.match(key)
  if(!hit){
   try{return await fetch(req)}catch(error){
    // Keep saved v1 playable offline until a full replacement is stored.
    for(const cacheName of previous){hit=await caches.match(key,{cacheName});if(hit)break}
    if(!hit)throw error
   }
  }
  const range=req.headers.get('Range')
  if(!range)return hit
  const m=/^bytes=(\d+)-(\d*)$/.exec(range)
  if(!m)return fetch(req)
  const data=await hit.arrayBuffer(),start=Number(m[1]),end=Math.min(m[2]?Number(m[2]):data.byteLength-1,data.byteLength-1)
  if(start>end)return new Response(null,{status:416})
  return new Response(data.slice(start,end+1),{status:206,headers:{
   'Content-Type':hit.headers.get('Content-Type'),'Content-Range':'bytes '+start+'-'+end+'/'+data.byteLength,
   'Content-Length':String(end-start+1),'Accept-Ranges':'bytes'
  }})
 })())
})
