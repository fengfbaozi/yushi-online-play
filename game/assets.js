// HTML, CSS, the map images and sounds load directly. Chromium blocks fetch
// and WebGL texture uploads from sibling files under file: URLs.
;(function(api){
'use strict'
const root=new URL('.',document.currentScript.src)
const url=path=>new URL(path,root).href
const pending=new Map()
function data(path){
 if(pending.has(path))return pending.get(path)
 const task=new Promise((resolve,reject)=>{
  const s=document.createElement('script')
  s.src=url('local-data/'+path+'.js')
  s.charset='utf-8'
  s.onload=s.onerror=()=>{
   s.remove()
   if(s.payload===undefined)reject(Error('无法读取 '+path+'，请检查预览工程/local-data 文件夹。'))
   else resolve(s.payload)
   delete s.payload
  }
  document.head.append(s)
 }).finally(()=>pending.delete(path))
 pending.set(path,task)
 return task
}
function accept(script,value){script.payload=value}
async function unpack(path){
 const base64=await data(path)
 const bytes=Uint8Array.fromBase64?Uint8Array.fromBase64(base64):Uint8Array.from(atob(base64),c=>c.charCodeAt(0))
 const stream=new Response(bytes).body.pipeThrough(new DecompressionStream('gzip'))
 return new Response(stream).arrayBuffer()
}
async function textureURL(path){return 'data:image/webp;base64,'+await data(path)}

function progress(n,step){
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

Object.assign(api,{accept,url,data,unpack,textureURL,progress,audioClips})
})(globalThis.Yushi={})
