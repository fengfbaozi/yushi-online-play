// HTML, CSS, the map images and sounds load directly. Chromium blocks fetch
// and WebGL texture uploads from sibling files under file: URLs.
;(function(api){
'use strict'
const root=new URL('./game/',document.baseURI)
const url=path=>new URL(path,root).href
const pending=new Map()
function request(path,attempt){
 return new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src=url('local-data/'+path+'.js')+(attempt&&location.protocol!=='file:'?'?retry='+attempt:'')
  s.charset='utf-8'
  const timer=setTimeout(finish,attempt||path.startsWith("fast/")?60000:25000)
  function finish(){
   clearTimeout(timer)
   s.onload=s.onerror=null
   s.remove()
   if(s.payload===undefined)reject(Error('资源 '+path+' 下载失败。请检查网络，切换 Wi-Fi 或移动数据后重试。'))
   else resolve(s.payload)
   delete s.payload
  }
  s.onload=s.onerror=finish
  document.head.append(s)
 })
}
function data(path){
 if(api.startup && Object.hasOwnProperty.call(api.startup,path))return Promise.resolve(api.startup[path])
 if(pending.has(path))return pending.get(path)
 const task=(async()=>{
  for(let i=0;;i++){
   try{return await request(path,i)}catch(e){
    if(i>=2||location.protocol==='file:')throw e
    const stage=document.getElementById('bootStage')
    if(stage)stage.textContent='连接中断，正在重试 '+(i+1)+'/2'
    await new Promise(done=>setTimeout(done,600*(i+1)))
   }
  }
 })().finally(()=>pending.delete(path))
 pending.set(path,task)
 return task
}
function accept(script,value){script.payload=value}
function decode(text){
 if(Uint8Array.fromBase64)return Uint8Array.fromBase64(text)
 const raw=atob(text),out=new Uint8Array(raw.length)
 for(let i=0;i<out.length;i++)out[i]=raw.charCodeAt(i)
 return out
}
// On a phone, read compressed bytes directly. Preserve finished blocks across
// interrupted visits. The file: package and offline cache use script wrappers.
const mobile=matchMedia('(pointer:coarse)').matches||navigator.connection?.saveData
const lite=new URLSearchParams(location.search).get('lite')!=='0'&&mobile
const loaded=new Map()
const net=location.protocol==='https:'||location.protocol==='http:'
const downloadCache=net&&mobile&&window.isSecureContext&&'caches' in window
 ?caches.open('yushi-binary-1.1').catch(()=>null):Promise.resolve(null)
function report(name,n){
 loaded.set(name,n)
 let received=0
 for(const value of loaded.values())received+=value
 const total=api.packs['play.gz'][0]+api.packs['actors.glb'][0]
 progress(4+Math.floor(56*received/total),'校园与角色 '+(received/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB')
}
function binary(src,name,length){
 return new Promise((resolve,reject)=>{
  const req=new XMLHttpRequest()
  let timer
  function reset(){clearTimeout(timer);timer=setTimeout(()=>req.abort(),15000)}
  req.open('GET',src)
  req.responseType='arraybuffer'
  req.onprogress=e=>{reset();report(name,Math.min(length,e.loaded))}
  req.onerror=req.onabort=req.ontimeout=()=>reject(Error(name))
  req.onloadend=()=>clearTimeout(timer)
  req.onload=()=>{
   if(req.status===200&&req.response?.byteLength===length)resolve(new Uint8Array(req.response))
   else reject(Error(name))
  }
  reset();req.send()
 })
}
async function part(path,i,length){
 const name=path+'-'+i
 if(net&&mobile&&navigator.onLine!==false){
  const src=url('local-data/bytes/'+name+'.bin')
  try{
   const cache=await downloadCache
   const hit=await cache?.match(src).catch(()=>null)
   if(hit){
    const bytes=new Uint8Array(await hit.arrayBuffer())
    if(bytes.length===length)return bytes
   }
   const bytes=await binary(src,name,length)
   if(cache)cache.put(src,new Response(bytes)).catch(()=>{})
   return bytes
  }catch{ /* A filter may block binary URLs. Retry with the regular package. */ }
 }
 return decode(await data('fast/'+name))
}
function begin(){
 for(const [path,[length,size]] of Object.entries(api.packs)){
  const job=download(path,length,size)
  job.catch(()=>{})
  downloads.set(path,job)
 }
}
const downloads=new Map()
async function download(path,length,size){
 const bytes=new Uint8Array(length)
 let next=0
 async function worker(){
  while(next*size<length){
   const i=next++,n=Math.min(size,length-i*size)
   const block=await part(path,i,n)
   if(block.length!==n)throw Error('资源不完整，请重新载入')
   bytes.set(block,i*size)
   report(path+'-'+i,n)
  }
 }
 const workers=mobile?2:Math.ceil(length/size)
 await Promise.all(Array.from({length:workers},worker))
 return bytes
}
async function unpack(path){
 const gate=path==='chunks/sample-74.bin'&&api.gate
 if(gate)delete api.gate
 const job=downloads.get(path)
 downloads.delete(path)
 const bytes=job?await job:decode(await (gate||data(path)))
 if(typeof DecompressionStream!=='undefined'){
  try{
   const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
   return await new Response(stream).arrayBuffer()
  }catch{}
 }
 return gzipFallback.gunzipSync(bytes).buffer
}
async function textureURL(path,full=false){
 return 'data:image/webp;base64,'+await data(!full?path.replace('textures/','mobile/'):path)
}
function progress(n,step){
 if(!document.getElementById('bootProgress'))return
 if(n<parseInt(document.getElementById('bootPercent').textContent))return
 document.getElementById('bootProgress').style.width=n+'%'
 document.getElementById('bootPercent').textContent=n+'%'
 document.getElementById('bootStage').textContent=step
}
function audioClips(){
 const meow=new Audio(),laugh=new Audio()
 for(const [audio,key,volume] of [[meow,'meow',.31],[laugh,'laugh',.22]]){
  audio.preload='none';audio.src=url(key+'.mp3');audio.volume=volume
 }
 let blocked=0
 function stop(){meow.pause();laugh.pause();blocked=0}
 function play(a){
  a.currentTime=0
  a.play().catch(()=>{})
 }
 return {stop,meow:()=>play(meow),voice:()=>play(laugh),laugh:()=>{
  if(performance.now()<blocked||!laugh.paused)return
  blocked=performance.now()+4500
  play(laugh)
  // The edited 3 s file ends naturally, including on a slow first download.
 }}
}

Object.assign(api,{begin,lite,mobile,accept,url,data,unpack,textureURL,progress,audioClips})
})(globalThis.Yushi={})
