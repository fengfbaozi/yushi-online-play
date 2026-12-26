;(function(api,T){
'use strict'
// Instanced street trees. Leaf clusters are painted locally at load, with real
// gaps between blades. No per-tree texture, network fetch, or alpha sorting.
const V=T.Vector3, {sin,cos,PI}=Math
function randomSource(seed){
 return ()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
}
function leafAtlas(){
 const c=document.createElement('canvas'),s=256
 c.width=s*4;c.height=s
 const ctx=c.getContext('2d',{willReadFrequently:true}),random=randomSource(991)
 function line(x,y,u,v,w,color){
  ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(u,v)
  ctx.lineWidth=w;ctx.strokeStyle=color;ctx.stroke()
 }
 function blade(x,y,angle,r,w,color,bend=0){
  const a=r*cos(angle),b=r*sin(angle),m=w*sin(angle),n=w*cos(angle)
  ctx.beginPath();ctx.moveTo(x,y)
  ctx.quadraticCurveTo(x+a*.46+m*(1+bend),y+b*.46-n*(1+bend),x+a,y+b)
  ctx.quadraticCurveTo(x+a*.46-m*(1-bend),y+b*.46+n*(1-bend),x,y)
  ctx.fillStyle=color;ctx.fill()
 }
 const greens=['#34644a','#426f44','#567e3c','#619448','#719e46','#8bae4d','#a7c362']
 // Outer branchlets carry fewer leaves so that the silhouette breaks up.
 for(let tile of [0,2]){
  ctx.save();ctx.translate(tile*s,0)
  for(let i=0;i<42;i++){
   const a=i*2.39996,rad=Math.sqrt((41-i)/42),x=128+cos(a)*rad*93,y=118+sin(a)*rad*87
   if(i%2===0)line(128+(x-128)*.45,128+(y-128)*.45,x,y,2,'#6e6931')
   const tone=1.15+(175-y)/70+random()*1.6
   for(let j=0;j<11;j++){
    const t=random()*PI*2,d=random()*20
    const k=Math.max(0,Math.min(6,Math.floor(tone+random()*2.4-.99)))
    blade(x+cos(t)*d,y+sin(t)*d,t+.6*random(),10+12*random(),5+8*random(),greens[k])
   }
  }
  ctx.restore()
 }
 ctx.save();ctx.translate(s,0)
 line(128,243,128,12,3,'#859944')
 for(let j=0;j<25;j++){
  const t=j/24
  for(let sign of [-1,1]){
   const x=128+sign*2,y=226-205*t+random()*4
   const u=sign*(.53+.85*(1-t)+random()*.17)-PI/2
   const r=(30+sin(PI*(.1+.84*t))*78)*(1-.4*t)*(.85+random()*.25)
   blade(x,y,u,r,7+random()*6,greens[1+Math.floor(random()*3+t*1.8)],sign*.88)
  }
 }
 ctx.restore()
 ctx.fillStyle='#80654e';ctx.fillRect(3*s,0,s,s)
 for(let i=0;i<520;i++){
  const x=3*s+random()*s,y=random()*s
  line(x,y,x+random()*4-2,y+random()*72,random()*4,['#56433866','#bba38442','#422e2557'][i%3])
 }
 // Pack an opaque colour in uncovered texels, retaining zero alpha. This
 // prevents a dark fringe when small leaves collapse into the mip chain.
 const pixels=ctx.getImageData(0,0,c.width,s).data
 for(let i=0;i<pixels.length;i+=4)if(!pixels[i+3]){
  pixels[i]=88;pixels[i+1]=137;pixels[i+2]=64
 }
 const map=new T.DataTexture(new Uint8Array(pixels.buffer),c.width,s)
 map.flipY=true;map.colorSpace=T.SRGBColorSpace;map.generateMipmaps=true
 map.magFilter=T.LinearFilter;map.minFilter=T.LinearMipmapLinearFilter;map.needsUpdate=true
 return map
}
function treeGeometry(kind,detail){
 const p=[],normal=[],color=[],uv=[],ids=[],flex=[]
 const random=randomSource(712+kind*3+Number(detail)),Y=new V(0,1,0)
 const horizontal=a=>new V(cos(a),0,sin(a))
 function vertex(point,dir,shade,tile,u,v,wind=0){
  p.push(...point);normal.push(...dir)
  color.push(shade,shade,shade);uv.push((tile+.012+.976*u)/4,.012+.976*v)
  flex.push(wind)
 }
 // A tapered fork has its own bark normals and stays rigid at the root.
 function branch(a,b,r,t,n){
  const axis=b.clone().sub(a).normalize()
  const A=new V().crossVectors(axis,Math.abs(axis.y)>.8?new V(1,0,0):Y).normalize()
  const B=new V().crossVectors(axis,A),start=p.length/3
  for(let i=0;i<=n;i++){
   const angle=2*PI*i/n,d=A.clone().multiplyScalar(cos(angle)).addScaledVector(B,sin(angle))
   vertex(a.clone().addScaledVector(d,r),d,.63,3,i/n,0)
   vertex(b.clone().addScaledVector(d,t),d,.92,3,i/n,1)
   if(i<n){const j=start+2*i;ids.push(j,j+2,j+1,j+2,j+3,j+1)}
  }
 }
 function foliage(o,A,B,tile,shade){
  const start=p.length/3
  for(let [a,b] of [[-1,-1],[1,-1],[1,1],[-1,1]]){
   const q=o.clone().addScaledVector(A,a).addScaledVector(B,b)
   // Use the crown's lighting normals, not the orientation of the cards.
   const n=new V(q.x,(q.y-.57)*1.3+.25,q.z).normalize()
   vertex(q,n,shade*(b<0?.84:1.08),tile,(a+1)*.5,(b+1)*.5,b<0?.19:1)
  }
  ids.push(start,start+1,start+2,start+2,start+3,start)
 }
 if(kind===1){
  // Palms at the main entrance, with articulated, arching fronds.
  if(!detail){
   branch(new V(0,-.072,0),new V(.011,.37,0),.027,.016,7)
   branch(new V(.011,.368,0),new V(.032,.79,0),.016,.012,7)
   branch(new V(.031,.742,0),new V(.032,.806,0),.029,.021,6)
  }
  const base=new V(.032,.786,0)
  for(let i=0;i<(detail?6:12);i++){
   const t=i/(detail?6:12),a=i*2.4+(detail?.74:0)
   const axis=horizontal(a),A=horizontal(a+PI/2).multiplyScalar(.095+random()*.026)
   A.y=(random()-.5)*.062
   const length=.315-.17*t*t
   function at(v){return base.clone().addScaledVector(axis,length*v).addScaledVector(Y,(t*.32+.115)*v-(.227-.049*t)*v*v)}
   const start=p.length/3
   for(let j=0;j<4;j++){
    const v=j/3,o=at(v)
    for(let k of [-1,1]){
     const n=axis.clone().multiplyScalar(.35+.6*v).addScaledVector(Y,1.12-.63*v).normalize()
     vertex(o.clone().addScaledVector(A,k),n,.63+.43*t+.13*v,1,(k+1)*.5,v,v)
    }
    if(j<3){let q=start+j*2;ids.push(q,q+1,q+3,q,q+3,q+2)}
   }
  }
 }else{
  const bush=kind===2
  if(!detail&&!bush){
   branch(new V(0,-.071,0),new V(.012,.28,.003),.034,.021,7)
   branch(new V(.012,.27,.003),new V(-.016,.636,.016),.022,.008,6)
  }
  const count=bush?5:9
  for(let i=0;i<count;i++){
   const a=2.4*i+.12*sin(i),t=i/(count-1)
   const axis=horizontal(a),side=horizontal(a+PI/2)
   const origin=new V(.008-.02*t,bush?.12:.27+.25*t,.003)
   const mid=axis.clone().multiplyScalar((bush?.26:.128)*(1-t*.75));mid.y=bush?.25:.408+t*.25
   const end=axis.clone().multiplyScalar((bush?.52:.254)*(1-Math.pow(t,3)))
   end.y=bush?.395+.32*t:.545+.305*t+.033*cos(a)
   if(!detail&&!bush){
    branch(origin,mid,.013,.008,4)
    branch(mid,end,.008,.003,4)
   }
   if(detail){
    const d=end.clone().lerp(mid,.36).addScaledVector(side,.081)
    if(!bush)branch(mid,d,.005,.001,4)
    foliage(d,side.clone().multiplyScalar(.12),axis.clone().multiplyScalar(.075).addScaledVector(Y,.081),2,.77+.31*t)
    foliage(end.clone().addScaledVector(Y,.06),axis.clone().multiplyScalar(.095),side.clone().multiplyScalar(.093).addScaledVector(Y,.076),0,.85+.25*t)
   }else{
    const h=bush?.46:.155
    foliage(end,side.clone().multiplyScalar(h*1.21),axis.clone().multiplyScalar(h*.52).addScaledVector(Y,h),i%2?0:2,.71+.36*t)
    foliage(end,axis.clone().multiplyScalar(h*.93),side.clone().multiplyScalar(h*.83).addScaledVector(Y,h*.36),i%2?2:0,.78+.3*t)
   }
  }
 }
 const g=new T.BufferGeometry()
 for(const [name,array,size] of [['position',p,3],['normal',normal,3],['color',color,3],['uv',uv,2],['flex',flex,1]])g.setAttribute(name,new T.Float32BufferAttribute(array,size))
 g.setIndex(ids)
 return g
}
function createFoliage({scene,trees,items,rand}){
 const focus={value:new V()},opening={value:0}
 const map=leafAtlas(),time={value:0},meshes=[],groups=new Map(),tmp=new T.Object3D()
 const geometries=[0,1,2].map(k=>[treeGeometry(k,false),treeGeometry(k,true)])
 const mats=[0,1].map(detail=>{
  const mat=new T.MeshLambertMaterial({map,vertexColors:true,side:T.DoubleSide,alphaTest:.35})
  mat.onBeforeCompile=shader=>{
   shader.uniforms.breeze=time;shader.uniforms.focus=focus;shader.uniforms.opening=opening
   shader.vertexShader='varying vec3 crownPos;uniform float breeze;attribute float flex;varying float leafFade;\n'+shader.vertexShader.replace('#include <begin_vertex>',`
    #include <begin_vertex>
    vec3 root=instanceMatrix[3].xyz;
    float range=distance(root,cameraPosition);
    float flutter=sin(breeze*1.5+root.x*.19+root.z*.21+position.y*3.)*.004+
        sin(breeze*2.31+root.x*.67+position.z*11.)*.0019;
    transformed.xz+=vec2(1.,.42)*flutter*flex*(1.-smoothstep(70.,205.,range));
    crownPos=(instanceMatrix*vec4(transformed,1.)).xyz;
    leafFade=${detail?'1.-smoothstep(62.,113.,range)':'1.'};
   `)
   shader.fragmentShader='uniform vec3 focus; uniform float opening; varying vec3 crownPos; varying float leafFade;\n'+shader.fragmentShader
    .replace('#include <normal_fragment_begin>',T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;',''))
    .replace('#include <alphatest_fragment>',`vec2 screenU=dFdx(vMapUv.xy*vec2(4.,1.)),screenV=dFdy(vMapUv.xy*vec2(4.,1.));
    float aspect=(dot(screenU,screenU)+dot(screenV,screenV))/max(.000001,abs(screenU.x*screenV.y-screenV.x*screenU.y));
    float thin=vMapUv.x<.75?smoothstep(4.,11.,aspect):0.;
    if(opening>0.){
     vec3 ray=focus-cameraPosition;
     float t=clamp(dot(crownPos-cameraPosition,ray)/max(.01,dot(ray,ray)),0.,1.);
     float cover=length(crownPos-cameraPosition-ray*t);
     if(t<.985&&cover<opening*(.60+.4*t))discard;
    }
    diffuseColor.a*=leafFade*(1.-thin);\n#include <alphatest_fragment>`)
  }
  mat.customProgramCacheKey=()=> 'leaves'+detail
  return mat
 })
 for(const [x,b,y,shrub,custom] of trees){
  const z=-b,u=(x+620.3)*.719+(z-613.8)*.694,v=(x+620.3)*.694-(z-613.8)*.719
  const palm=!shrub&&Math.abs(u)<25&&v>-32&&v<157
  const kind=shrub?2:palm?1:0
  const h=custom||(shrub?1.3:palm?9.8:7.7)*(.81+.4*rand()),w=h*(shrub?.93:palm?.84:.87+.23*rand())
  const item={kind:shrub?'Bush':'Tree',x,y,z,h,r:shrub?.58:h*.26,points:shrub?4:12,parts:[]}
  items.push(item)
  const key=kind+':'+Math.floor(x/255)+':'+Math.floor(z/255)
  if(!groups.has(key))groups.set(key,{kind,records:[]})
  tmp.position.set(x,y,z);tmp.rotation.set(0,rand()*2*PI,0)
  tmp.scale.set(w,h,w*(.86+rand()*.18));tmp.updateMatrix()
  const tint=new T.Color([0xfaf2d6,0xddefec,0xe8f0de,0xf9fad7,0xe8fffa][Math.floor(rand()*5)])
  groups.get(key).records.push({item,m:tmp.matrix.clone(),tint})
 }
 for(const {kind,records} of groups.values()){
  const [coarse,tips]=geometries[kind].map((geo,j)=>{
   const o=new T.InstancedMesh(geo,mats[j],records.length)
   o.castShadow=!j;o.receiveShadow=true
   records.forEach(({item,m,tint},i)=>{
    o.setMatrixAt(i,m);o.setColorAt(i,tint);item.parts.push({o,i,m})
   })
   o.computeBoundingSphere();o.boundingSphere.radius+=1
   scene.add(o);return o
  })
  meshes.push({coarse,tips,box:coarse.boundingSphere})
 }
 return function updateFoliage(p,clock,over,choice,radius,ride){
  focus.value.copy(p);focus.value.y+=choice===1?.42:ride?.bus?1.4:.98
  opening.value=over?0:choice===2?Math.min(9,radius*.81):ride?.bus?2.35:choice===1?.67:1.22
  time.value=clock
  for(let {coarse,tips,box} of meshes){
   const dist=box.center.distanceTo(p)-box.radius
   coarse.visible=over||choice===2||dist<985
   tips.visible=!over&&dist<170
  }
 }
}

Object.assign(api,{createFoliage})
})(globalThis.Yushi,globalThis.THREE)
