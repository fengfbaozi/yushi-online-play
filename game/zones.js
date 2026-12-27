;(function(api,T){
'use strict'
const {BufferAttribute,BufferGeometry,Color,Mesh,Vector3}=T
const {prepareFacade}=api
// Each zone is one replacement for a group of gameplay meshes. Those meshes
// remain in the collision world and provide the individually falling sections.
function decode(buffer,zone){
 const a=new Int32Array(buffer),n=a[0],l=a[1]
 if(n<3||l!==zone.faces*3||2+4*n+l!==a.length)throw Error('近景建筑数据不完整')
 const ao=new Uint8Array(n),pos=new Float32Array(3*n),rgb=new Uint8Array(3*n)
 const idx=n<65536?new Uint16Array(l):new Uint32Array(l)
 const color=new Color(),palette=new Map()
 let offset=2
 for(let axis=0;axis<3;axis++)for(let i=axis,d=0;i<3*n;i+=3)pos[i]=(d+=a[offset++])*.001
 for(let i=0,d=0;i<3*n;i+=3){
  d+=a[offset++]
  ao[i/3]=d>>>24
  let tint=palette.get(d&0xffffff)
  if(!tint){
   color.setHex(d&0xffffff)
   tint=[Math.round(color.r*255),Math.round(color.g*255),Math.round(color.b*255)]
   palette.set(d&0xffffff,tint)
  }
  rgb[i]=tint[0];rgb[i+1]=tint[1];rgb[i+2]=tint[2]
 }
 for(let i=0,d=0;i<l;i++)idx[i]=d+=a[offset++]
 const g=new BufferGeometry()
 g.setAttribute('position',new BufferAttribute(pos,3))
 g.setAttribute('color',new BufferAttribute(rgb,3,true))
 g.setIndex(new BufferAttribute(idx,1))
 g.setAttribute('skyBlock',new BufferAttribute(ao,1))
 return g
}

// Small facade elements can be separate gameplay objects but part of a
// single source model. Match a sparse set of world-space samples instead
// of relying on Blender names, array indices or bounding boxes alone.
function key(x,y,z){return Math.round(x*4)*67108864+Math.round(z*4)*8192+Math.round(y*4)}
function matchExtras(zone,geo,extras){
 const [x,y,z,u,v,w]=zone.box,queries=new Map(),candidates=[]
 for(const m of extras){
  const b=m.geometry.boundingBox,o=m.position
  if(b.min.x+o.x>u||b.max.x+o.x<x||b.min.z+o.z>w||b.max.z+o.z<z||b.min.y+o.y>v||b.max.y+o.y<y)continue
  const p=m.geometry.attributes.position.array,keys=[]
  for(let i=0;i<p.length;i+=3*Math.max(1,Math.floor(p.length/96))){
   const k=key(p[i]+o.x,p[i+1]+o.y,p[i+2]+o.z)
   queries.set(k,false);keys.push(k)
  }
  candidates.push([m,keys])
 }
 const p=geo.attributes.position.array
 if(queries.size)for(let i=0;i<p.length;i+=3){
  const k=key(p[i],p[i+1],p[i+2])
  if(queries.has(k))queries.set(k,true)
 }
 for(const [m,keys] of candidates){
  if(keys.length>=6&&keys.filter(k=>queries.get(k)).length>=.78*keys.length){
   zone.base.push(m)
   extras.delete(m)
  }
 }
}

// A few survey blocks contain extra structures missing from the independent
// models (notably the Xinmin clock tower). Keep the geometry beyond their
// bounds when switching to high detail, with the same vertex colours.
function preserveLandmarks(zone,g){
 const [x,y,z,u,v,w]=zone.extents||zone.box,keep=[]
 for(const m of zone.base){
  const o=m.position,b=m.geometry.boundingBox
  const high=b.max.y+o.y>v+2
  const beyond=b.max.z+o.z>w+5||b.min.z+o.z<z-5||b.max.x+o.x>u+5||b.min.x+o.x<x-5
  if(!high&&!beyond)continue
  const geo=m.geometry,idx=geo.index.array,p=geo.attributes.position.array,c=geo.attributes.color.array
  const outside=j=>p[j]+o.x<x-1||p[j]+o.x>u+1||p[j+2]+o.z<z-1||p[j+2]+o.z>w+1
  const top=j=>p[j+1]+o.y>v+.1
  for(let i=0;i<idx.length;i+=3){
   const a=idx[i]*3,b=idx[i+1]*3,d=idx[i+2]*3
   if(!(high&&(top(a)||top(b)||top(d)))&&!(beyond&&outside(a)&&outside(b)&&outside(d)))continue
   for(let k of [a,b,d])keep.push(p[k]+o.x,p[k+1]+o.y,p[k+2]+o.z,c[k],c[k+1],c[k+2])
  }
 }
 if(!keep.length)return
 const old=g.attributes.position.count,n=old+keep.length/6
 const ao=new Uint8Array(n)
 ao.set(g.attributes.skyBlock.array)
 g.setAttribute('skyBlock',new BufferAttribute(ao,1))
 const p=new Float32Array(n*3),c=new Uint8Array(n*3)
 const idx=n<65536?new Uint16Array(g.index.count+n-old):new Uint32Array(g.index.count+n-old)
 p.set(g.attributes.position.array);c.set(g.attributes.color.array);idx.set(g.index.array)
 for(let i=old,k=0;i<n;i++,k+=6){
  p[3*i]=keep[k];p[3*i+1]=keep[k+1];p[3*i+2]=keep[k+2]
  c[3*i]=keep[k+3];c[3*i+1]=keep[k+4];c[3*i+2]=keep[k+5]
  idx[g.index.count+i-old]=i
 }
 g.setAttribute('position',new BufferAttribute(p,3))
 g.setAttribute('color',new BufferAttribute(c,3,true))
 g.setIndex(new BufferAttribute(idx,1))
}

function distance(zone,p){
 const b=zone.box
 return Math.hypot(Math.max(b[0]-p.x,0,p.x-b[3]),Math.max(b[2]-p.z,0,p.z-b[5]))
}
const pause=()=>new Promise(resolve=>{
 if(globalThis.requestIdleCallback)requestIdleCallback(()=>resolve(),{timeout:60})
 else setTimeout(resolve,1)
})

async function createZones({scene,tiles,mat,unpack,data,spawn,sampleMat}){
 let index
 try{
  index=await data('chunks/index.json')
 }catch(e){
  console.warn('暂由基础校园模型提供漫游',e)
  return ()=>false
 }
 const extras=new Set(tiles.filter(m=>m.material===mat&&!m.userData.lod&&m.geometry.index&&!m.userData.protected))
 const zones=index.map(z=>({...z,base:tiles.filter(o=>o.userData.lod===z.id),d:distance(z,spawn),retry:0}))
  .filter(z=>z.base.length)
 const mobile=globalThis.matchMedia?.('(pointer:coarse)').matches||globalThis.navigator?.deviceMemory<=4
 const active=api.lite?65:mobile?84:148,preload=active+(api.lite?16:43),release=preload+(api.lite?40:85)
 // Only validated, segmented zones opt in. Original index and base world remain readable.
 try{
  const specs=await data('chunks/sample.json')
  for(const z of zones)if(specs[z.id]){
   try{api.bindSample(z,specs[z.id])}catch(e){console.warn('保留原近景',z.name,e)}
  }
  const linked=zones.filter(z=>z.id>=58&&z.id<=60)
  if(linked.some(z=>!z.sample))for(const z of linked)delete z.sample
 }catch(e){console.warn('保留原有分区',e)}
 let jobs=0
 async function load(z,first=false){
  z.loading=true;jobs++
  try{
   const buffer=await unpack('chunks/'+(z.sample?.file||z.file))
   if(!first)await pause()
   if(!first&&z.d>release)return
   if(z.sample){
    const objects=await api.decodeSample(buffer,z,sampleMat,pause)
    if(!first&&z.d>release){
     for(const {mesh} of objects)mesh.geometry.dispose()
     return
    }
    for(const {mesh} of objects)scene.add(mesh)
    z.objects=objects
    return
   }
   const geo=decode(buffer,z)
   if(!z.matched){matchExtras(z,geo,extras);z.matched=true}
   preserveLandmarks(z,geo)
   if(!first&&z.faces>60000)await pause()
   geo.computeBoundingBox()
   const center=geo.boundingBox
   const pivot=center.getCenter(new Vector3())
   pivot.y=center.min.y
   geo.translate(-pivot.x,-pivot.y,-pivot.z)
   geo.computeBoundingSphere();geo.computeVertexNormals()
   if(!first&&z.faces>60000)await pause()
   prepareFacade(geo)
   const mesh=new Mesh(geo,mat)
   mesh.position.copy(pivot);mesh.name=z.name;mesh.userData.zone=z.id
   mesh.visible=false;mesh.castShadow=mesh.receiveShadow=true
   scene.add(mesh);z.mesh=mesh
  }catch(e){
   z.retry=performance.now()+30000
   console.warn('暂用基础建筑',z.name,e)
  }finally{jobs--;z.loading=false}
 }
 const gate=zones.find(z=>z.id===74)
 if(!api.lite&&gate&&gate.d<preload)await load(gate,true)
 const capacity=api.lite?1:2
 // Gewu's three wings share structures along the boundaries. Switch them
 // together to prevent seams and mixed slopes through the joining corridors.
 const wings=zones.filter(z=>z.id>=58&&z.id<=60)
 if(wings.length){
  const extents=wings[0].box.map((_,i)=>(i<3?Math.min:Math.max)(...wings.map(z=>z.box[i])))
  for(const z of wings)z.extents=extents
 }
 const ready=z=>z.sample?!!z.objects&&z.base.every(m=>!m.material.transparent):!!z.mesh&&z.base.every(m=>!m.userData.gone&&!m.userData.combatAnim&&!m.userData.combatChunks&&!m.material.transparent&&!m.renderOrder)
 api.combatZones=zones
 const updateZones=function updateZones(p,over,choice){
  const roam=!over&&choice!==2
  let changed=false
  for(const z of zones)z.d=distance(z,p)
  if(wings.length){
   const d=Math.min(...wings.map(z=>z.d))
   for(const z of wings)z.d=d
  }
  if(!over&&jobs<capacity&&(!api.lite||document.getElementById("loading").hidden)){
   const now=performance.now()
   const queue=zones.filter(z=>(roam||z.sample)&&!z.mesh&&!z.objects&&!z.loading&&z.retry<=now&&z.d<preload)
   queue.sort((a,b)=>a.d-b.d)
   for(const z of queue){if(jobs>=capacity)break;load(z)}
  }
  const wingsReady=wings.every(ready)
  for(const z of zones){
   if(z.objects){
    const show=!over&&z.d<active+(z.shown?25:0)&&(wings.includes(z)?wingsReady:ready(z))
    if(show!==z.shown){z.shown=show;changed=true}
    for(const {base,mesh} of z.objects){
     const visible=show&&base.visible&&!base.userData.gone&&!base.userData.combatChunks
     if(visible!==mesh.visible){changed=true;mesh.visible=visible}
     if(!visible)continue
     // Read simulation state on every frame, including the first after async load.
     mesh.position.copy(base.position);mesh.quaternion.copy(base.quaternion)
     mesh.scale.copy(base.scale);mesh.renderOrder=base.renderOrder
     base.visible=false
    }
    if(z.d>release){
     for(const {mesh} of z.objects){scene.remove(mesh);mesh.geometry.dispose()}
     z.objects=null;z.shown=false
    }
    continue
   }
   const m=z.mesh
   if(!m)continue
   const show=roam&&z.d<active+(m.visible?25:0)&&(wings.includes(z)?wingsReady:ready(z))
   if(m.visible!==show){changed=true;m.visible=show}
   // Basic visibility was restored by the main culling pass this frame.
   if(show)for(const base of z.base)base.visible=false
   if(z.d>release){
    scene.remove(m);m.geometry.dispose();z.mesh=null
   }
  }
  return changed
 }
 updateZones.zones=zones
 return updateZones
}

Object.assign(api,{createZones})
})(globalThis.Yushi,globalThis.THREE)
