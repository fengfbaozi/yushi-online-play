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
 if(api.early?.has(path)){
  const first=api.early.get(path)
  api.early.delete(path)
  return first
 }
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
let received=0
async function download(path){
 const [length,size]=api.packs[path],bytes=new Uint8Array(length)
 let next=0
 async function worker(){
  while(next*size<length){
   const i=next++,part=decode(await data('fast/'+path+'-'+i))
   if(part.length!==Math.min(size,length-i*size))throw Error('资源不完整，请重新载入')
   bytes.set(part,i*size)
   received+=part.length
   const total=api.packs['play.gz'][0]+api.packs['actors.glb'][0]
   progress(4+Math.floor(56*received/total),'校园与角色 '+(received/1e6).toFixed(1)+' / '+(total/1e6).toFixed(1)+' MB')
  }
 }
 await Promise.all(Array.from({length:Math.ceil(length/size)},worker))
 return bytes
}
async function unpack(path){
 const bytes=api.packs[path]?await download(path):decode(await data(path))
 if(typeof DecompressionStream!=='undefined'){
  try{
   const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
   return await new Response(stream).arrayBuffer()
  }catch{}
 }
 return gzipFallback.gunzipSync(bytes).buffer
}
const mobile=matchMedia('(pointer:coarse)').matches||navigator.connection?.saveData
async function textureURL(path,full=false){
 return 'data:image/webp;base64,'+await data(!full?path.replace('textures/','mobile/'):path)
}
function progress(n,step){
 if(!document.getElementById('bootProgress'))return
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

Object.assign(api,{mobile,accept,url,data,unpack,textureURL,progress,audioClips})
})(globalThis.Yushi={})
