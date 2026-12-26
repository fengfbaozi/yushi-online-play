const nameV1='yushi-online-play-v1'
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()))
self.addEventListener('fetch',event=>{
 const req=event.request
 if(req.method!=='GET'||!req.url.startsWith(self.registration.scope))return
 event.respondWith((async()=>{
  const cache=await caches.open(nameV1)
  const path=req.url.slice(self.registration.scope.length).split('?')[0]
  const hit=await cache.match(path||'index.html')
  if(!hit)return fetch(req)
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
