;(function(api,T){
'use strict'

// The walking mesh keeps the original shoreline triangles. This second, opaque
// surface shares their depth and sits between the terrain and the mouth decal.
function waterPlanes(floors){
 const levels=new Map()
 for(const floor of floors){
  const {index,attributes:{position:p,color:c}}=floor.geometry
  if(!c||!index)continue
  const rgb=c.array,idx=index.array
  for(let i=0;i<idx.length;i+=3){
   const k=idx[i],j=k*3
   if(rgb[j]!==26||rgb[j+1]!==125||rgb[j+2]!==139)continue
   const y=p.getY(k)
   if(!levels.has(y))levels.set(y,{y,points:[],segments:new Map(),faces:[],box:new T.Box3()})
   const level=levels.get(y),vertices=[]
   for(let q=0;q<3;q++){
    const v=idx[i+q],point=new T.Vector3().fromBufferAttribute(p,v)
    vertices.push(point);level.box.expandByPoint(point)
    level.points.push(point.x,y,point.z)
   }
   const [a,b,d]=vertices,area=(b.x-a.x)*(d.z-a.z)-(b.z-a.z)*(d.x-a.x)
   if(Math.abs(area)<.000001)continue
   level.faces.push({x:a.x,z:a.z,x0:Math.min(a.x,b.x,d.x),x1:Math.max(a.x,b.x,d.x),z0:Math.min(a.z,b.z,d.z),z1:Math.max(a.z,b.z,d.z),
    ax:(d.z-a.z)/area,az:(a.x-d.x)/area,bx:(a.z-b.z)/area,bz:(b.x-a.x)/area})
   for(let q=0;q<3;q++){
    const p=vertices[q],r=vertices[(q+1)%3]
    const key=[p.x+' '+p.z,r.x+' '+r.z].sort().join('/')
    if(!level.segments.delete(key))level.segments.set(key,[p,r])
   }
  }
 }
 return [...levels.values()]
}

// Shore distance is a small, antialiased texture tracing the exact boundary,
// including the edges shared by distinct terrain chunks. No per-frame CPU bake.
function shoreMask(level){
 const {min,max}=level.box,s=3.5,w=(max.x-min.x+2),h=(max.z-min.z+2)
 const canvas=document.createElement('canvas')
 canvas.width=Math.ceil(w*s);canvas.height=Math.ceil(h*s)
 const ctx=canvas.getContext('2d')
 ctx.fillStyle='black';ctx.fillRect(0,0,canvas.width,canvas.height)
 ctx.setTransform(canvas.width/w,0,0,canvas.height/h,0,0)
 ctx.translate(1-min.x,1-min.z)
 ctx.lineCap=ctx.lineJoin='round'
 ctx.beginPath()
 for(const [a,b] of level.segments.values()){ctx.moveTo(a.x,a.z);ctx.lineTo(b.x,b.z)}
 for(let i=16;i>=1;i--){
  const shade=Math.round(255*(17-i)/16)
  ctx.strokeStyle='rgb('+shade+','+shade+','+shade+')'
  ctx.lineWidth=i*.46
  ctx.stroke()
 }
 const result=new T.CanvasTexture(canvas);result.flipY=false
 return [result,new T.Vector4(min.x-1,min.z-1,1/w,1/h)]
}

// Analytic capillary waves with a periodic derivative map. Multiple spatial
// scales drift at separate rates, with mipmaps to suppress distant sparkle.
function slopeMap(){
 const n=256,field=new Float32Array(n*n*2),data=new Uint8Array(n*n*2)
 const tab=Float32Array.from({length:n},(_,i)=>Math.sin(i*2*Math.PI/n))
 for(let j=0;j<37;j++){
  const frequency=2+Math.pow(j/36,1.8)*56
  const kx=Math.round(frequency*Math.cos(j*2.03)),kz=Math.round(frequency*Math.sin(j*2.03))
  const weight=15/Math.hypot(kx,kz)
  let ptr=0
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){
   const d=weight*tab[(x*kx+y*kz+j*j*37)&255]
   field[ptr++]+=kx*d;field[ptr++]+=kz*d
  }
 }
 for(let i=0;i<data.length;i++)data[i]=Math.max(0,Math.min(255,Math.round(127.5+field[i])))
 const map=new T.DataTexture(data,n,n,T.RGFormat)
 map.wrapS=map.wrapT=T.RepeatWrapping
 map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter
 map.generateMipmaps=true;map.needsUpdate=true
 return map
}
const waterVert=`
 #include <common>
 #include <shadowmap_pars_vertex>
 #include <fog_pars_vertex>
 uniform mat4 reflectedVP;
 varying vec4 projected;
 varying vec3 world;
 void main(){
  vec4 worldPosition=modelMatrix*vec4(position,1.);
  vec4 mvPosition=viewMatrix*worldPosition;
  world=worldPosition.xyz;
  projected=reflectedVP*worldPosition;
  gl_Position=projectionMatrix*mvPosition;
  vec3 transformedNormal=normalMatrix*vec3(0.,1.,0.);
  #include <shadowmap_vertex>
  #include <fog_vertex>
 }`
const waterFrag=`
 #include <common>
 #include <packing>
 #include <bsdfs>
 #include <fog_pars_fragment>
 #include <lights_pars_begin>
 #include <shadowmap_pars_fragment>
 #include <shadowmask_pars_fragment>
 uniform sampler2D ripples,shore,mirror;
 uniform vec4 shoreBox;
 uniform float seconds,reflectWeight;
 varying vec4 projected;
 varying vec3 world;
 vec2 wave(vec2 p){return texture2D(ripples,p).rg-.5;}
 void main(){
  vec2 p=world.xz;
  vec3 eye=cameraPosition-world;
  float dist=length(eye);
  eye/=max(dist,.01);
  vec2 wind=mat2(.82,-.57,.57,.82)*p;
  float t=seconds;
  vec2 a=wave(wind*vec2(.053,.106)+t*vec2(.009,-.018));
  vec2 b=wave(wind.yx*vec2(.27,.105)+t*vec2(-.030,.009)).yx;
  vec2 c=wave(wind*vec2(.39,.71)+t*vec2(-.018,.051));
  float detail=1.-smoothstep(10.,98.,dist);
  vec2 slope=mat2(.82,.57,-.57,.82)*(a*.111+b*.083+c*.053*detail);
  vec3 n=normalize(vec3(slope.x,1.,slope.y));
  vec3 r=reflect(-eye,n);
  vec3 sky=mix(vec3(.66,.814,.878),vec3(.115,.435,.746),sqrt(clamp(r.y,0.,1.)));
  vec3 env=sky;
  float edge=texture2D(shore,(p-shoreBox.xy)*shoreBox.zw).r;
  if(reflectWeight>.0001&&projected.w>0.){
   vec2 uv=projected.xy/projected.w*.5+.5;
   vec2 delta=slope*vec2(.30,.62)*(.19+.45/(1.+dist*.123));
   vec2 st=uv+delta;
   vec2 f=smoothstep(vec2(.006),vec2(.064),min(st,1.-st));
   env=mix(sky,texture2D(mirror,st).rgb,f.x*f.y*reflectWeight);
  }
  float sunlit=getShadowMask();
  vec3 sun=normalize(vec3(-24.,105.,98.));
  float facing=clamp(dot(eye,n),0.,1.);
  float fresnel=.188+.674*pow(1.-facing,3.);
  float depth=(1.-edge);
  vec3 shallows=vec3(.111,.421,.344);
  vec3 bed=mix(shallows,vec3(.017,.228,.252),smoothstep(.0,.96,depth));
  bed*=.984+.096*a.y+.085*b.x+.038*c.x*detail;
  float line=sin(depth*39.+a.y*1.82+t*1.56);
  bed+=vec3(.042,.064,.052)*edge*edge*line*detail;
  bed*=.71+.29*sunlit;
  vec3 color=mix(bed,env,fresnel);
  float glint=clamp(dot(sun,r),0.,1.);
  color+=vec3(1.,.93,.76)*sunlit*(.17*pow(glint,68.)+.91*pow(glint,690.));
  color+=.091*pow(max(.0,slope.y*8.),2.)*detail*sunlit;
  gl_FragColor=vec4(color,1.);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`

function sheet(level,shared,scene){
 const g=new T.BufferGeometry()
 g.setAttribute('position',new T.Float32BufferAttribute(level.points,3))
 g.computeBoundingSphere();g.boundingBox=level.box
 const [shore,shoreBox]=shoreMask(level)
 const material=new T.ShaderMaterial({
  name:'玉师 · 湖光',lights:true,fog:true,side:T.DoubleSide,
  polygonOffset:true,polygonOffsetFactor:-.25,polygonOffsetUnits:-1,
  uniforms:{...T.UniformsUtils.merge([T.UniformsLib.lights,T.UniformsLib.fog]),
   ...shared,shore:{value:shore},shoreBox:{value:shoreBox},reflectWeight:{value:0}},
  vertexShader:waterVert,fragmentShader:waterFrag
 })
 const lake=new T.Mesh(g,material)
 lake.name='湖光 · '+level.y.toFixed(2);lake.renderOrder=-8;lake.receiveShadow=true
 scene.add(lake)
 level.mesh=lake;level.weight=material.uniforms.reflectWeight
 delete level.points;delete level.segments
}

// Mirror the eye, then make the lake plane the virtual camera's near plane.
// Restricting the frustum itself also culls geometry below the lake.
function reflectView(camera,virtual,waterY,reflectedVP,look,clipPlane,clip,corner){
 virtual.position.copy(camera.position);virtual.position.y=2*waterY-camera.position.y
 camera.getWorldDirection(look);look.y=-look.y
 virtual.up.set(0,1,0).applyQuaternion(camera.quaternion);virtual.up.y=-virtual.up.y
 virtual.lookAt(look.add(virtual.position))
 virtual.updateMatrixWorld(true)
 virtual.projectionMatrix.copy(camera.projectionMatrix)
 virtual.projectionMatrix.elements[0]*=.82;virtual.projectionMatrix.elements[5]*=.82
 virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
 reflectedVP.multiplyMatrices(virtual.projectionMatrix,virtual.matrixWorldInverse)
 clipPlane.normal.set(0,1,0);clipPlane.constant=-waterY-.018
 clipPlane.applyMatrix4(virtual.matrixWorldInverse)
 clip.set(...clipPlane.normal,clipPlane.constant)
 const m=virtual.projectionMatrix.elements
 corner.set(Math.sign(clip.x),Math.sign(clip.y),1,1).applyMatrix4(virtual.projectionMatrixInverse)
 const dot=clip.dot(corner)
 if(dot<.0001)return false
 clip.multiplyScalar(2/dot)
 m[2]=clip.x;m[6]=clip.y;m[10]=clip.z+1;m[14]=clip.w
 virtual.projectionMatrixInverse.copy(virtual.projectionMatrix).invert()
 return true
}

function waterWorld({scene,renderer,camera,floors,player}){
 const levels=waterPlanes(floors)
 const low=matchMedia('(pointer:coarse)').matches
 const target=new T.WebGLRenderTarget(1,1,{depthBuffer:true})
 target.texture.name='湖面倒影'
 const virtual=new T.PerspectiveCamera(),frustum=new T.Frustum()
 const matrix=new T.Matrix4(),reflectedVP=new T.Matrix4(),size=new T.Vector2()
 const plane=new T.Plane(),clip=new T.Vector4(),corner=new T.Vector4(),look=new T.Vector3()
 const shared={seconds:{value:0},mirror:{value:target.texture},ripples:{value:slopeMap()},reflectedVP:{value:reflectedVP}}
 for(const level of levels)sheet(level,shared,scene)
 const playerModel=player||scene.children.find(o=>o.isGroup&&o.children.some(c=>c.name==='Cat'))
 let previous=null,last=-100
 const hidden=[],center=new T.Vector3()
 function drawReflection(clock,level){
  if(!reflectView(camera,virtual,level.y,reflectedVP,look,plane,clip,corner))return false
  renderer.getDrawingBufferSize(size)
  const ratio=Math.min(.5,(low?384:768)/Math.max(size.x,size.y))
  target.setSize(Math.max(1,Math.round(size.x*ratio)),Math.max(1,Math.round(size.y*ratio)))
  const old=renderer.getRenderTarget(),auto=renderer.shadowMap.autoUpdate,need=renderer.shadowMap.needsUpdate
  for(const l of levels)l.mesh.visible=false
  for(const o of scene.children){
   if(!o.visible)continue
   let skip=o===playerModel||o.material?.transparent===true||o.userData.noReflection
   if(o.isMesh){
    const bound=o.boundingSphere||o.geometry.boundingSphere
    if(bound&&o.renderOrder>=-10&&center.copy(bound.center).add(o.position).distanceTo(camera.position)>bound.radius+310){
     skip=true
    }
    if(o.isInstancedMesh&&!o.frustumCulled)skip=true
   }
   if(skip){o.visible=false;hidden.push(o)}
  }
  renderer.shadowMap.autoUpdate=false;renderer.shadowMap.needsUpdate=false
  try{
   renderer.setRenderTarget(target)
   if(!renderer.autoClear)renderer.clear()
   renderer.render(scene,virtual)
  }finally{
   renderer.setRenderTarget(old)
   renderer.shadowMap.autoUpdate=auto;renderer.shadowMap.needsUpdate=need
   for(const o of hidden)o.visible=true
   hidden.length=0
   for(const l of levels)l.mesh.visible=true
  }
  last=clock;previous=level
  return true
 }
 function updateWater(clock,p,over,choice){
  shared.seconds.value=clock
  camera.updateMatrixWorld()
  frustum.setFromProjectionMatrix(matrix.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse))
  let nearest=null,d=low?48:74
  for(const l of levels){
   l.weight.value=0
   if(over||choice===2||camera.position.y<=l.y+.055||!frustum.intersectsBox(l.box))continue
   const distance=Math.min(l.box.distanceToPoint(p),l.box.distanceToPoint(camera.position))
   if(distance<d){nearest=l;d=distance}
  }
  if(!nearest){previous=null;return}
  if(previous!==nearest||last>clock||clock-last>(low?.14:.078)){
   if(!drawReflection(clock,nearest)){previous=null;return}
  }
  nearest.weight.value=1-T.MathUtils.smoothstep(d,low?26:47,low?48:74)
 }
 updateWater.isLake=(x,z,h=-Infinity)=>{
  for(const {y,box,faces} of levels){
   if(h>y+.04||x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z)continue
   for(const a of faces){
    if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue
    const dx=x-a.x,dz=z-a.z,u=dx*a.ax+dz*a.az,v=dx*a.bx+dz*a.bz
    if(u>=-.00001&&v>=-.00001&&u+v<1.00001)return true
   }
  }
  return false
 }
 updateWater.waterLevelAt=(x,z,h=-Infinity)=>{
  for(const {y,box,faces} of levels){
   if(h>y+.04||x<box.min.x||x>box.max.x||z<box.min.z||z>box.max.z)continue
   for(const a of faces){
    if(x<a.x0||x>a.x1||z<a.z0||z>a.z1)continue
    const dx=x-a.x,dz=z-a.z,u=dx*a.ax+dz*a.az,v=dx*a.bx+dz*a.bz
    if(u>=-.00001&&v>=-.00001&&u+v<1.00001)return y
   }
  }
  return null
 }
 return updateWater
}

Object.assign(api,{waterWorld})
})(globalThis.Yushi,globalThis.THREE)
