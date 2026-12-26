;(function(api,T){
'use strict'

// Sample the upper surface of the actual campus. Work only around the viewer.
// Stable, jittered world coordinates allow us to reuse the previous cells as
// we walk without grass swimming, or protruding through paths and bridge decks.
function meadow(scene,floors){
 const side=8,N=24,area=N*N,step=side/N,patches=new Map()
 const position=[],colour=[],normal=[]
 function point(x,y,z,f){
  position.push(x,y,z);colour.push(.241*f,.458*f,.102*f);normal.push(x*.65,.94,z*.65)
 }
 for(let i=0;i<7;i++){
  const a=i*2.4,x=Math.cos(a),z=Math.sin(a),r=.04+.06*(i%3),h=.07+((i*17)%11)*.006
  point(x*r-z*.014,-.012,z*r+x*.014,.58)
  point(x*r+z*.014,-.012,z*r-x*.014,.71)
  point(x*r*1.44,h,z*r*1.44,1.38)
 }
 const geo=new T.BufferGeometry()
 for(const [id,vals] of [['position',position],['normal',normal],['color',colour]])geo.setAttribute(id,new T.Float32BufferAttribute(vals,3))
 const mat=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide})
 const time={value:0}
 mat.onBeforeCompile=s=>{
  s.uniforms.tGrass=time
  s.vertexShader='uniform float tGrass;\n'+s.vertexShader.replace('#include <begin_vertex>',[
   '#include <begin_vertex>',
   'vec3 g=instanceMatrix[3].xyz;',
   'float fade=1.-smoothstep(10.,19.,distance(cameraPosition,g));',
   'float bend=sin(tGrass*1.8+g.x*.73+g.z*.94)*.26+.13*sin(g.z*4.1+tGrass*3.);',
   'transformed.x+=max(position.y,0.)*bend;',
   'transformed*=fade;'
  ].join('\n'))
  s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
 }
 const mesh=new T.InstancedMesh(geo,mat,area*49)
 mesh.receiveShadow=true;mesh.frustumCulled=false;mesh.userData.noReflection=true
 mesh.count=0;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage)
 scene.add(mesh)
 const dummy=new T.Object3D(),tint=new T.Color()
 const xs=new Float32Array(area),zs=new Float32Array(area),ys=new Float32Array(area),green=new Uint8Array(area)
 function make(U,V){
  const u=U*side,v=V*side
  let seed=(Math.imul(U,23731)^Math.imul(V,45007))>>>0
  const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
  ys.fill(-1e4);green.fill(0)
  for(let k=0;k<area;k++){
   xs[k]=u+(k%N+.1+.8*rand())*step;zs[k]=v+(Math.floor(k/N)+.1+.8*rand())*step
  }
  for(const m of floors){
   const g=m.geometry,b=g.boundingBox
   if(b.max.x<u||b.max.z<v||b.min.x>u+side||b.min.z>v+side)continue
   const p=g.attributes.position.array,rgb=g.attributes.color.array,idx=g.index.array
   for(let j=0;j<idx.length;j+=3){
    const a=3*idx[j],d=3*idx[j+1],e=3*idx[j+2]
    const x=p[a],z=p[a+2],X=p[d],Z=p[d+2],xx=p[e],zz=p[e+2]
    const left=Math.max(0,Math.floor((Math.min(x,X,xx)-u)/step)),right=Math.min(N-1,Math.floor((Math.max(x,X,xx)-u)/step))
    if(right<left)continue
    const lo=Math.max(0,Math.floor((Math.min(z,Z,zz)-v)/step)),hi=Math.min(N-1,Math.floor((Math.max(z,Z,zz)-v)/step))
    if(hi<lo)continue
    const det=(X-x)*(zz-z)-(Z-z)*(xx-x)
    if(Math.abs(det)<1e-7)continue
    const lawn=rgb[a+1]>rgb[a]*1.34&&rgb[a+1]>rgb[a+2]*1.46
    for(let row=lo;row<=hi;row++)for(let k=row*N+left;k<=row*N+right;k++){
     const dx=xs[k]-x,dz=zs[k]-z
     const A=(dx*(zz-z)-dz*(xx-x))/det,B=(dz*(X-x)-dx*(Z-z))/det
     if(A<0||B<0||A+B>1)continue
     const y=p[a+1]+A*(p[d+1]-p[a+1])+B*(p[e+1]-p[a+1])
     if(y<ys[k]||(lawn&&!green[k]&&y<ys[k]+.02))continue
     ys[k]=y;green[k]=lawn
    }
   }
  }
  const data=[]
  for(let k=0;k<area;k++)if(green[k]){
   const x=xs[k],z=zs[k],g=.84+.19*Math.sin(x*.95+z*.43)+.14*Math.cos(z*2.4-x)
   const h=g*(.61+rand()*.76)
   dummy.position.set(x,ys[k],z);dummy.rotation.y=rand()*6.28
   dummy.scale.set(.78+rand()*.43,h,.94);dummy.updateMatrix()
   data.push(...dummy.matrix.elements)
   tint.setRGB(.8+rand()*.39,.84+rand()*.24,.74+rand()*.54)
   data.push(tint.r,tint.g,tint.b)
  }
  return new Float32Array(data)
 }
 let previous=''
 return (cam,t,enabled)=>{
  mesh.visible=enabled;time.value=t
  if(!enabled)return
  const cx=Math.floor(cam.x/side),cz=Math.floor(cam.z/side)
  const key=cx*65536+cz
  if(previous===key)return
  previous=key
  const seen=new Set()
  mesh.count=0
  for(let i=cx-3;i<=cx+3;i++)for(let j=cz-3;j<=cz+3;j++){
   const id=i*65536+j
   seen.add(id)
   if(!patches.has(id))patches.set(id,make(i,j))
   const buf=patches.get(id)
   for(let k=0;k<buf.length;k+=19){
    mesh.setMatrixAt(mesh.count,dummy.matrix.fromArray(buf,k))
    mesh.setColorAt(mesh.count++,tint.fromArray(buf,k+16))
   }
  }
  for(const id of patches.keys())if(!seen.has(id))patches.delete(id)
  mesh.instanceMatrix.needsUpdate=true
  if(mesh.instanceColor)mesh.instanceColor.needsUpdate=true
 }
}

Object.assign(api,{meadow})
})(globalThis.Yushi,globalThis.THREE)
