;(()=>{
 if(!window.isSecureContext||location.protocol==='file:'||!navigator.serviceWorker||!window.caches)return
 const button=document.getElementById('saveGame')
 const cacheName='yushi-online-play-1.1'
 const register=async()=>{
  await navigator.serviceWorker.register(new URL('../sw.js',Yushi.url('offline.js')))
  await navigator.serviceWorker.ready
 }
 async function save(){
  button.disabled=true
  button.textContent='准备离线包…'
  try{
   await register()
   const cache=await caches.open(cacheName)
   const res=await fetch('./files.json?v=1.1',{cache:'no-cache'})
   if(!res.ok)throw Error('manifest')
   const files=await res.json()
   let done=0,next=0,failed=false
   async function worker(){
    while(!failed&&next<files.length){
     const file=files[next++]
     if(!await cache.match(file)){
      const controller=new AbortController()
      const timeout=setTimeout(()=>controller.abort(),60000)
      try{
       const response=await fetch(file,{signal:controller.signal})
       if(!response.ok||response.status!==200)throw Error(file)
       await cache.put(file,response)
      }catch(e){failed=true;throw e}finally{clearTimeout(timeout)}
     }
     if(!failed)button.textContent='离线保存 '+(++done)+'/'+files.length
    }
   }
   await Promise.all([worker(),worker(),worker()])
   await cache.put('./files.json',new Response(JSON.stringify(files)))
   for(const name of ['yushi-online-play-v1','yushi-online-play-fast1'])await caches.delete(name).catch(()=>{})
   button.textContent='已可离线游玩'
  }catch(e){
   button.disabled=false
   button.textContent='保存失败，点击续传'
  }
 }
 button.onclick=save
 button.hidden=false
 caches.open(cacheName).then(async cache=>{
  if(await cache.match('./files.json')){
   button.disabled=true
   button.textContent='已可离线游玩'
  }
 }).catch(()=>{})
})()
