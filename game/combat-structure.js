// Fine-grained architectural slicing and load-bearing support graph.
// Pure geometry/math helpers (no Three.js dependency) so they can be unit-tested
// directly in Node and called from combat.js at runtime.
;(function(api){
'use strict'

function cellKey(ix,iy,iz){return ix+','+iy+','+iz}

// Exact triangle-vs-AABB clipping into horizontal architectural cells.
// Each triangle is Sutherland-Hodgman clipped against every grid cell its AABB
// overlaps, interpolating uv/color/finish at cut edges. Result: every chunk's
// geometry lies strictly inside one storey height (<= csY) and bounded footprint,
// so walls break into clean holes instead of 20m-tall uncut triangle ribbons.
const V_STRIDE = 10 // x,y,z, r,g,b, u,v, f0,f1
function slicePartGeometry(opts){
 const {position,index,color,uv,finish}=opts
 const origin=opts.origin||[0,0,0]
 const colorNormalized=opts.colorNormalized!==false
 const csX=opts.csX||3.4,csY=opts.csY||2.8,csZ=opts.csZ||3.4,minTris=opts.minTris||20,maxSpanK=Math.min(1.92,opts.maxSpan||1.85)
 const triCount=Math.floor(index.length/3)
 if(!triCount)return []

 // Precompute world positions and bounding box for grid origin alignment.
 let minWx=Infinity,minWy=Infinity,minWz=Infinity,maxWx=-Infinity,maxWy=-Infinity,maxWz=-Infinity
 for(let v=0;v<position.length/3;v++){
  const x=position[v*3]+origin[0],y=position[v*3+1]+origin[1],z=position[v*3+2]+origin[2]
  if(x<minWx)minWx=x;if(y<minWy)minWy=y;if(z<minWz)minWz=z
  if(x>maxWx)maxWx=x;if(y>maxWy)maxWy=y;if(z>maxWz)maxWz=z
 }
 const gx0=minWx,gy0=opts.groundY!==undefined?opts.groundY:minWy,gz0=minWz

 // Grid key packed into string (cells per axis are small integers).
 const grid=new Map()
 const keyOf=(ix,iy,iz)=>ix+','+iy+','+iz
 function getCell(ix,iy,iz){
  const key=keyOf(ix,iy,iz)
  let c=grid.get(key)
  if(!c){c={key,ix,iy,iz,vlist:[],vmap:new Map(),tris:[],box:[Infinity,Infinity,Infinity,-Infinity,-Infinity,-Infinity]};grid.set(key,c)}
  return c
 }
 function vertKey(v){
  // Separate by finish kind, AO, colour and UV as well as position: original sample
  // meshes duplicate edge vertices per material. Merging them by position alone
  // made stone/brick corners inherit glass finish=3 -> blue checkerboard mosaic.
  return Math.round(v[0]*1000)+','+Math.round(v[1]*1000)+','+Math.round(v[2]*1000)
   +'|'+Math.round(v[8])+','+Math.round(v[9]*32)
   +','+Math.round(v[3]*31)+','+Math.round(v[4]*31)+','+Math.round(v[5]*31)
   +','+Math.round(v[6]*32)+','+Math.round(v[7]*32)
 }
 function addVert(c,v){
  const k=vertKey(v)
  let idx=c.vmap.get(k)
  if(idx!==undefined)return idx
  idx=c.vlist.length;c.vlist.push(v);c.vmap.set(k,idx)
  const b=c.box
  if(v[0]<b[0])b[0]=v[0];if(v[1]<b[1])b[1]=v[1];if(v[2]<b[2])b[2]=v[2]
  if(v[0]>b[3])b[3]=v[0];if(v[1]>b[4])b[4]=v[1];if(v[2]>b[5])b[5]=v[2]
  return idx
 }

 // Reusable polygon clip buffers (max 3+6=9 vertices after 6 plane clips).
 const A=new Float64Array(160),B=new Float64Array(160)
 // Each plane: axis, limit, sign (+1 keep coord>=limit, -1 keep coord<=limit).
 function clipPlane(bufIn,nIn,bufOut,axis,limit,sign){
  if(nIn===0)return 0
  let nOut=0
  for(let i=0;i<nIn;i++){
   const j=(i+1)%nIn
   const iBase=i*V_STRIDE,jBase=j*V_STRIDE
   const di=(bufIn[iBase+axis]-limit)*sign
   const dj=(bufIn[jBase+axis]-limit)*sign
   const inI=di>=-1e-7,inJ=dj>=-1e-7
   if(inI){
    const o=nOut*V_STRIDE
    for(let k=0;k<V_STRIDE;k++)bufOut[o+k]=bufIn[iBase+k]
    nOut++
   }
   if((inI&&!inJ)||(!inI&&inJ)){
    const t=di/(di-dj)
    const o=nOut*V_STRIDE
    for(let k=0;k<V_STRIDE;k++)bufOut[o+k]=bufIn[iBase+k]+(bufIn[jBase+k]-bufIn[iBase+k])*t
    nOut++
   }
  }
  return nOut
 }

 const tmp0=new Float64Array(V_STRIDE),tmp1=new Float64Array(V_STRIDE),tmp2=new Float64Array(V_STRIDE)
 const tris=[]
 for(let t=0;t<triCount;t++){
  const i0=index[t*3],i1=index[t*3+1],i2=index[t*3+2]
  const put=(dst,vi)=>{
   dst[0]=position[vi*3]+origin[0];dst[1]=position[vi*3+1]+origin[1];dst[2]=position[vi*3+2]+origin[2]
   if(color){
    if(colorNormalized===false){dst[3]=color[vi*3];dst[4]=color[vi*3+1];dst[5]=color[vi*3+2]}
    else{dst[3]=color[vi*3]/255;dst[4]=color[vi*3+1]/255;dst[5]=color[vi*3+2]/255}
   }else{dst[3]=dst[4]=dst[5]=1}
   if(uv){dst[6]=uv[vi*2];dst[7]=uv[vi*2+1]}else{dst[6]=dst[7]=0}
   if(finish){dst[8]=finish[vi*2];dst[9]=finish[vi*2+1]}else{dst[8]=dst[9]=0}
  }
  put(tmp0,i0);put(tmp1,i1);put(tmp2,i2)
  const tx0=Math.min(tmp0[0],tmp1[0],tmp2[0]),tx1=Math.max(tmp0[0],tmp1[0],tmp2[0])
  const ty0=Math.min(tmp0[1],tmp1[1],tmp2[1]),ty1=Math.max(tmp0[1],tmp1[1],tmp2[1])
  const tz0=Math.min(tmp0[2],tmp1[2],tmp2[2]),tz1=Math.max(tmp0[2],tmp1[2],tmp2[2])
  if(ty1-ty0<1e-6&&(tx1-tx0)*(tz1-tz0)<1e-6&&Math.hypot(tx1-tx0,tz1-tz0)<1e-4)continue
  const ix0=Math.floor((tx0-gx0)/csX+1e-9),ix1=Math.floor((tx1-gx0)/csX+1e-9)
  const iy0=Math.floor((ty0-gy0)/csY+1e-9),iy1=Math.floor((ty1-gy0)/csY+1e-9)
  const iz0=Math.floor((tz0-gz0)/csZ+1e-9),iz1=Math.floor((tz1-gz0)/csZ+1e-9)
  for(let iy=iy0;iy<=iy1;iy++){
   const yLo=gy0+iy*csY,yHi=yLo+csY
   if(ty1<yLo-1e-6||ty0>yHi+1e-6)continue
   for(let ix=ix0;ix<=ix1;ix++){
    const xLo=gx0+ix*csX,xHi=xLo+csX
    if(tx1<xLo-1e-6||tx0>xHi+1e-6)continue
    for(let iz=iz0;iz<=iz1;iz++){
     const zLo=gz0+iz*csZ,zHi=zLo+csZ
     if(tz1<zLo-1e-6||tz0>zHi+1e-6)continue
     A.set(tmp0,0);A.set(tmp1,V_STRIDE);A.set(tmp2,2*V_STRIDE)
     let bufA=A,bufB=B,n=3
     n=clipPlane(bufA,n,bufB,0,xLo,1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     n=clipPlane(bufA,n,bufB,0,xHi,-1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     n=clipPlane(bufA,n,bufB,1,yLo,1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     n=clipPlane(bufA,n,bufB,1,yHi,-1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     n=clipPlane(bufA,n,bufB,2,zLo,1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     n=clipPlane(bufA,n,bufB,2,zHi,-1);[bufA,bufB]=[bufB,bufA]
     if(n<3)continue
     let polyArea2=0
     for(let k=1;k<n-1;k++){
      const ax=bufA[k*V_STRIDE]-bufA[0],ay=bufA[k*V_STRIDE+1]-bufA[1],az=bufA[k*V_STRIDE+2]-bufA[2]
      const bx=bufA[(k+1)*V_STRIDE]-bufA[0],by=bufA[(k+1)*V_STRIDE+1]-bufA[1],bz=bufA[(k+1)*V_STRIDE+2]-bufA[2]
      const nx=ay*bz-az*by,ny=az*bx-ax*bz,nz=ax*by-ay*bx
      polyArea2+=Math.sqrt(nx*nx+ny*ny+nz*nz)
     }
     if(polyArea2<1e-5)continue
     const cell=getCell(ix,iy,iz)
     const v0=addVert(cell,Array.from(bufA.subarray(0,V_STRIDE)))
     for(let k=1;k<n-1;k++){
      const v1=addVert(cell,Array.from(bufA.subarray(k*V_STRIDE,(k+1)*V_STRIDE)))
      const v2=addVert(cell,Array.from(bufA.subarray((k+1)*V_STRIDE,(k+2)*V_STRIDE)))
      cell.tris.push(v0,v1,v2)
     }
    }
   }
  }
 }

 // Merge tiny cells ONLY into touching straight-line same-storey runs (pure x-run or pure z-run
 // of contiguous whole grid cells). Because every merged chunk owns a disjoint union of whole
 // grid cells in a single storey, no two chunk AABBs can ever overlap in positive volume.
 const layerOffsets=[[1,0],[-1,0],[0,1],[0,-1]]
 const allCells=[...grid.values()].filter(c=>c.tris.length>0)
 const maxStripCells=Math.max(1,Math.min(2,Math.round(maxSpanK)))
 for(const c of allCells){c.ix0=c.ix1=c.ix;c.iz0=c.iz1=c.iz}
 const gone=new Set()
 const tiny=allCells.filter(c=>c.tris.length/3<minTris).sort((a,b)=>a.tris.length-b.tris.length)
 for(const c of tiny){
  if(gone.has(c.key))continue
  let best=null,bestScore=Infinity
  for(const [dx,dz] of layerOffsets){
   const n=grid.get(keyOf(c.ix+dx,c.iy,c.iz+dz))
   if(!n||n===c||gone.has(n.key))continue
   let ix0,ix1,iz0,iz1
   if(dx!==0){
    if(c.iz0!==c.iz1||n.iz0!==n.iz1||c.iz0!==n.iz0)continue
    if(!(n.ix1+1===c.ix0||c.ix1+1===n.ix0))continue
    ix0=Math.min(c.ix0,n.ix0);ix1=Math.max(c.ix1,n.ix1);iz0=c.iz0;iz1=c.iz1
    if(ix1-ix0+1>maxStripCells)continue
   }else{
    if(c.ix0!==c.ix1||n.ix0!==n.ix1||c.ix0!==n.ix0)continue
    if(!(n.iz1+1===c.iz0||c.iz1+1===n.iz0))continue
    iz0=Math.min(c.iz0,n.iz0);iz1=Math.max(c.iz1,n.iz1);ix0=c.ix0;ix1=c.ix1
    if(iz1-iz0+1>maxStripCells)continue
   }
   const isAdequate=n.tris.length/3>=minTris
   const score=(isAdequate?0:1000)+(dx!==0?0:0.5)+n.tris.length/3
   if(score<bestScore){bestScore=score;best={n,ix0,ix1,iz0,iz1}}
  }
  if(best){
   const n=best.n
   n.ix0=best.ix0;n.ix1=best.ix1;n.iz0=best.iz0;n.iz1=best.iz1
   const remap=new Int32Array(c.vlist.length)
   for(let vi=0;vi<c.vlist.length;vi++)remap[vi]=addVert(n,c.vlist[vi])
   for(let i=0;i<c.tris.length;i++)n.tris.push(remap[c.tris[i]])
   grid.delete(c.key);gone.add(c.key)
  }
 }

 // Build chunk output buffers in local pivot coordinates (pivot = [centerX, yMin, centerZ]).
 const chunks=[]
 for(const cell of grid.values()){
  const tLen=cell.tris.length
  if(tLen<3)continue
  // Prune unreferenced vertices & compact.
  const remap=new Int32Array(cell.vlist.length).fill(-1)
  let used=0
  for(let i=0;i<tLen;i++){
   const vi=cell.tris[i]
   if(remap[vi]<0){remap[vi]=used++}
  }
  const b=cell.box
  const px=(b[0]+b[3])/2,py=b[1],pz=(b[2]+b[5])/2
  const pos=new Float32Array(used*3)
  const col=color?new Uint8Array(used*3):null
  const tuv=uv?new Float32Array(used*2):null
  const tfin=finish?new Float32Array(used*2):null
  for(let oldI=0;oldI<cell.vlist.length;oldI++){
   const ni=remap[oldI]
   if(ni<0)continue
   const v=cell.vlist[oldI]
   pos[ni*3]=v[0]-px;pos[ni*3+1]=v[1]-py;pos[ni*3+2]=v[2]-pz
   if(col){
    if(colorNormalized===false){col[ni*3]=Math.round(v[3]*255);col[ni*3+1]=Math.round(v[4]*255);col[ni*3+2]=Math.round(v[5]*255)}
    else{col[ni*3]=Math.round(v[3]*255);col[ni*3+1]=Math.round(v[4]*255);col[ni*3+2]=Math.round(v[5]*255)}
   }
   if(tuv){tuv[ni*2]=v[6];tuv[ni*2+1]=v[7]}
   if(tfin){tfin[ni*2]=v[8];tfin[ni*2+1]=v[9]}
  }
  const idx=used>65535?new Uint32Array(tLen):new Uint16Array(tLen)
  for(let i=0;i<tLen;i++)idx[i]=remap[cell.tris[i]]
  chunks.push({key:cell.key,allKeys:[cell.key],pos,col,uv:tuv,finish:tfin,idx,pivot:[px,py,pz],box:[b[0],b[1],b[2],b[3],b[4],b[5]],triCount:tLen/3})
 }
 return chunks
}


// Build load-bearing support links among chunk AABBs (world coords).
// Vertical bearing from below + lateral ties for cantilevers/lintels.
// Fixed-point computeUnsupported is order-independent.
function buildSupportGraph(boxes,groundY){
 const n=boxes.length
 const supports=new Array(n),supportWeights=new Array(n),totalWeight=new Float64Array(n),anchor=new Uint8Array(n)
 const thresholds=new Float64Array(n).fill(.46)
 const volOf=b=>Math.max(.1,b[3]-b[0])*Math.max(.1,b[4]-b[1])*Math.max(.1,b[5]-b[2])
 for(let i=0;i<n;i++){
  const b=boxes[i]
  if(b[1]<=groundY+1.6){anchor[i]=1;supports[i]=[];supportWeights[i]=[];totalWeight[i]=0;continue}
  // Vertical bearing ONLY from blocks directly underneath (resting contact, <=0.85m seam).
  // Never bridge vertical support across multi-metre air gaps (that caused floating masonry).
  const vCand=[]
  for(let j=0;j<n;j++){
   if(j===i)continue
   const q=boxes[j]
   if(q[4]>b[1]+1.15||q[4]<b[1]-.85||q[1]>=b[1]-.2)continue
   const ox=Math.min(b[3],q[3])-Math.max(b[0],q[0])
   const oz=Math.min(b[5],q[5])-Math.max(b[2],q[2])
   if(ox>.18&&oz>.18)vCand.push({j,w:ox*oz})
  }
  vCand.sort((a,c)=>c.w-a.w)
  const vSup=vCand.slice(0,8)
  const lat=[]
  const hi=b[4]-b[1]
  for(let j=0;j<n;j++){
   if(j===i)continue
   const q=boxes[j]
   const oy=Math.min(b[4],q[4])-Math.max(b[1],q[1])
   const minH=Math.min(hi,q[4]-q[1])
   if(oy<Math.min(.7,minH*.3))continue
   const gx=Math.max(b[0]-q[3],q[0]-b[3],0),gz=Math.max(b[2]-q[5],q[2]-b[5],0)
   const horizGap=Math.hypot(gx,gz)
   const pox=Math.min(b[3],q[3])-Math.max(b[0],q[0])
   const poz=Math.min(b[5],q[5])-Math.max(b[2],q[2])
   // Touching faces only: lateral arch action must not jump across open air gaps.
   const abuts=(gx<.65&&poz>.35)||(gz<.65&&pox>.35)
   if(!abuts||horizGap>.85)continue
   const overlapLen=Math.max(Math.min(pox,poz*1.2),Math.min(poz,pox*1.2),.4)
   lat.push({j,w:oy*overlapLen*.5})
  }
  lat.sort((a,c)=>c.w-a.w)
  const latTop=lat.slice(0,6)
  const vSum=vSup.reduce((s,c)=>s+c.w,0)
  const sList=[],wList=[]
  if(vSum>0){
   for(const c of vSup){sList.push(c.j);wList.push(c.w)}
   const latSum=latTop.reduce((s,c)=>s+c.w,0)
   const latCap=vSum*.18
   for(const c of latTop){sList.push(c.j);wList.push(latSum>0?latCap*c.w/latSum:0)}
   thresholds[i]=.45
  }else{
   for(const c of latTop){sList.push(c.j);wList.push(c.w)}
   thresholds[i]=.58
  }
  supports[i]=sList;supportWeights[i]=wList
  totalWeight[i]=wList.reduce((s,w)=>s+w,0)
 }
 const graph={supports,supportWeights,totalWeight,anchor,thresholds,order:boxes.map((_,i)=>i).sort((a,b)=>boxes[a][1]-boxes[b][1])}
 for(let pass=0;pass<5;pass++){
  const init=computeUnsupported(graph,new Uint8Array(n))
  if(!init.length)break
  for(const i of init){
   if(anchor[i])continue
   const b=boxes[i]
   if(totalWeight[i]===0&&volOf(b)<2.2){anchor[i]=1;supports[i]=[];supportWeights[i]=[];totalWeight[i]=0;continue}
   const cx=(b[0]+b[3])/2,cy=(b[1]+b[4])/2,cz=(b[2]+b[5])/2
   let best=-1,bd=14*14
   for(let j=0;j<n;j++){
    if(j===i)continue
    const q=boxes[j]
    if(q[4]>b[4]+.4)continue
    const d=(cx-(q[0]+q[3])/2)**2+((cy-(q[1]+q[4])/2)**2)*2+(cz-(q[2]+q[5])/2)**2
    if(d<bd){bd=d;best=j}
   }
   if(best>=0){supports[i]=[best];supportWeights[i]=[1];totalWeight[i]=1;thresholds[i]=.55}
   else{anchor[i]=1;supports[i]=[];supportWeights[i]=[];totalWeight[i]=0}
  }
 }
 return graph
}

function computeUnsupported(graph,deadFlags,extraDead){
 const {supports,supportWeights,totalWeight,anchor,thresholds}=graph
 const n=supports.length,supported=new Uint8Array(n)
 for(let i=0;i<n;i++){
  if(deadFlags[i]||(extraDead&&extraDead[i])){supported[i]=0;continue}
  supported[i]=1
 }
 let changed=true,passes=0
 while(changed&&passes++<80){
  changed=false
  for(let i=0;i<n;i++){
   if(!supported[i]||anchor[i])continue
   const tw=totalWeight[i]
   if(!tw){supported[i]=0;changed=true;continue}
   const sup=supports[i],w=supportWeights[i]
   let ok=0
   for(let k=0;k<sup.length;k++)if(supported[sup[k]])ok+=w[k]
   const need=thresholds?thresholds[i]:.48
   if(ok/tw<need){supported[i]=0;changed=true}
  }
 }
 const out=[]
 for(let i=0;i<n;i++)if(!deadFlags[i]&&!(extraDead&&extraDead[i])&&!supported[i])out.push(i)
 return out
}


api.combatStructure={slicePartGeometry,buildSupportGraph,computeUnsupported}
})(globalThis.Yushi)
