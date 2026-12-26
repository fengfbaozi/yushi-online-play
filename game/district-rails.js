// The source polylines are clipped against the exported terrain, paths and traffic lanes.
// One physics item per short run. Draw only nearby bays, grouped by material and profile.
;(function(api,T){
'use strict'
function profile(build){
 const p=[],c=[],idx=[],color=new T.Color()
 const unit=new T.BoxGeometry(1,1,1),v=unit.attributes.position
 build((x,y,z,w,h,d,hex)=>{
  color.setHex(hex)
  const offset=p.length/3
  for(let i=0;i<v.count;i++){
   p.push(x+w*v.getX(i),y+h*v.getY(i),z+d*v.getZ(i))
   c.push(color.r,color.g,color.b)
  }
  for(const i of unit.index.array)idx.push(i+offset)
 })
 unit.dispose()
 const geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.Float32BufferAttribute(p,3))
 geo.setAttribute('color',new T.Float32BufferAttribute(c,3))
 geo.setIndex(idx);geo.computeVertexNormals()
 return geo
}
function wire(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=512
 const g=canvas.getContext('2d')
 g.strokeStyle='#143e3a';g.lineWidth=2.1
 for(let j=-512;j<=1024;j+=32){
  g.moveTo(j,0);g.lineTo(j-512,512);g.moveTo(j,0);g.lineTo(j+512,512)
 }
 g.stroke()
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 tex.wrapS=tex.wrapT=T.RepeatWrapping;tex.repeat.set(1.8,1.65);tex.anisotropy=4
 const mat=new T.MeshLambertMaterial({map:tex,transparent:true,side:T.DoubleSide,depthWrite:false,opacity:.86})
 mat.forceSinglePass=true
 return mat
}
function districtRails(scene,items,runs){
 const groups=[],batches=[],steel=0x214b48,bronze=0xbd9351,stone=0xe4d9c5,slate=0x435460
 const finish=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.12})
 if(!runs.length)return ()=>{}
 const count=runs.reduce((n,[,,p])=>n+p.length,0)
 function batch(geo,mat=finish){
  const mesh=new T.InstancedMesh(geo,mat,count)
  mesh.count=0;mesh.visible=false;mesh.frustumCulled=false
  mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
  mesh.castShadow=mat===finish;mesh.receiveShadow=true
  mesh.userData.districtRail=true
  batches.push(mesh);scene.add(mesh)
  return mesh
 }
 // Local X spans one 3 m bay. The instance matrix shears only the rail along its slope.
 const bays=[
  batch(profile(box=>{
   for(const y of [.14,1.51,2.94])box(0,y,0,3,y===1.51?.043:.071,.064,steel)
   box(0,.035,0,3,.14,.156,0x667a75)
  })),
  batch(profile(box=>{
   box(0,.08,0,3,.31,.205,0xa49989)
   box(0,.25,0,3,.075,.243,stone)
   for(const y of [.39,1.31,1.48])box(0,y,0,3,.055,.061,slate)
   for(let i=-7;i<=7;i++)box(i*.19,.91,0,.032,1.17,.038,slate)
   box(0,1.51,0,3,.027,.073,bronze)
  })),
  batch(profile(box=>{
   box(0,.074,0,3,.26,.24,0xaa9981)
   box(0,.23,0,3,.06,.275,stone)
   for(const y of [.37,.76])box(0,y,0,3,.057,.065,slate)
   box(0,.84,0,3,.086,.105,0xa37b52)
   for(let i=-4;i<=4;i++)box(i*.31,.53,0,.032,.54,.037,slate)
  }))
 ]
 const posts=[
  batch(profile(box=>{
   box(0,1.47,0,.103,3.13,.103,steel)
   box(0,.107,0,.205,.32,.205,0x52645f)
   box(0,3.057,0,.138,.049,.138,0x497b6b)
   for(const y of [.16,1.51,2.93])box(0,y,0,.125,.088,.123,0x39655e)
  })),
  ...[1.65,.99].map(h=>batch(profile(box=>{
   box(0,h/2-.052,0,.30,h+.104,.30,stone)
   box(0,.124,0,.37,.35,.37,0x918a7f)
   box(0,h-.098,0,.33,.057,.33,bronze)
   box(0,h+.03,0,.40,.105,.40,slate)
   box(0,h+.095,0,.323,.042,.323,stone)
  })))
 ]
 const net=batch(new T.PlaneGeometry(3,2.8).translate(0,1.54,0),wire())
 const endpoints=new Set()
 for(const [district,k,points] of runs){
  const top=[3.08,1.77,1.11][k],n=points.length-1
  for(let first=0;first<n;first+=3){
   const last=Math.min(n,first+3)
   const a=points[first],b=points[last],x=(a[0]+b[0])/2,z=(a[2]+b[2])/2
   const y=Math.min(...points.slice(first,last+1).map(v=>v[1]))
   const parts=[],verts=[],idx=[]
   for(let i=first;i<last;i++){
    const [u,v,w]=points[i],[U,V,W]=points[i+1]
    const dx=U-u,dz=W-w,l=Math.hypot(dx,dz),cos=dx/l,sin=dz/l
    const span=new T.Matrix4().set(dx/3,0,-sin,(u+U)/2-x,(V-v)/3,1,0,(v+V)/2-y,dz/3,0,cos,(w+W)/2-z,0,0,0,1)
    parts.push([bays[k],span])
    if(k===0)parts.push([net,span])
    for(const j of i===n-1?[i,i+1]:[i]){
     const [X,Y,Z]=points[j],key=X+','+Z
     if(endpoints.has(key))continue
     endpoints.add(key)
     parts.push([posts[k],new T.Matrix4().set(cos,0,-sin,X-x,0,1,0,Y-y,sin,0,cos,Z-z,0,0,0,1)])
    }
    const start=verts.length/3
    for(const [X,Y,Z] of [points[i],points[i+1]]){
     verts.push(X-x,Y-y-.08,Z-z,X-x,Y-y+top,Z-z)
    }
    idx.push(start,start+2,start+1,start+1,start+2,start+3)
   }
   const geo=new T.BufferGeometry()
   geo.setAttribute('position',new T.Float32BufferAttribute(verts,3));geo.setIndex(idx);geo.computeBoundingBox()
   // A detached collision proxy keeps the original Fence rules, without extra draw calls.
   const mesh=new T.Mesh(geo,finish)
   mesh.position.set(x,y,z);mesh.userData.district=district
   const r=Math.max(1.05,Math.max(Math.abs(b[0]-a[0]),Math.abs(b[2]-a[2]))*.22)
   const item={kind:'Fence',district,style:k,mesh,x,y,z,r,h:geo.boundingBox.max.y,points:Math.round(5+r*4.5)}
   groups.push({item,parts});items.push(item)
  }
 }
 const matrix=new T.Matrix4()
 return (p,over,mouth,radius)=>{
  const range=over?Infinity:mouth?Math.max(270,radius*14):270
  for(const batch of batches)batch.count=0
  for(const {item:a,parts} of groups){
   if(a.gone||Math.abs(a.x-p.x)>range||Math.abs(a.z-p.z)>range)continue
   a.mesh.updateMatrix()
   for(const [batch,local] of parts)batch.setMatrixAt(batch.count++,matrix.multiplyMatrices(a.mesh.matrix,local))
  }
  for(const b of batches){b.visible=b.count>0;if(b.visible)b.instanceMatrix.needsUpdate=true}
 }
}
api.districtRails=districtRails
})(globalThis.Yushi,globalThis.THREE)
