// The original play.gz remains authoritative for collisions, scoring and transforms.
;(function(api,T){
'use strict'
const palette=new Map()
function finishColor(hex){
 if(palette.has(hex))return palette.get(hex)
 const tint=new T.Color(),p={
  0x787977:[0xa5a8ab,1],0x979692:[0x50575d,1],0x9f6f5b:[0xb38273,1],
  0xae6043:[0x67483e,1],0xaaa8a4:[0xbec5c6,1],0xc2b8ae:[0xf4e7ce,1],
  0xeee6d7:[0xf4eedf,2],0xe3d6bd:[0xfff5da,2],0xfaf6e9:[0xfff9ea,2],
  0x497589:[0x497589,3],0x586572:[0x324957,4],0xc3cbc9:[0x74919a,4],
  0x799098:[0x71848a,4],0x53646a:[0x47565d,4],0x405561:[0x344858,4],
  0xe7ad43:[0xefaf3e,5],0xa2815c:[0xc79955,5],0xa42324:[0xba2020,6],
  0xffeaba:[0xffeaba,7]
 }[hex]||[hex,0]
 tint.setHex(p[0])
 const result=[...tint.toArray().map(v=>Math.round(v*255)),p[1]]
 palette.set(hex,result);return result
}
function sampleMaterial(uniforms){
 const mat=new T.MeshStandardMaterial({side:T.DoubleSide,vertexColors:true,flatShading:true,roughness:.76})
 mat.customProgramCacheKey=()=> 'YS02-surfaces'
 mat.onBeforeCompile=s=>{
  for(const name of ['stone','stone_nr','wall','wall_nr'])s.uniforms['campus_'+name]=uniforms['campus_'+name]
  const header='varying vec2 vMetres; varying vec2 vFinish; varying vec3 vSite;\n'
  s.vertexShader=header+'attribute vec2 finish; attribute float siteYOff;\n'+s.vertexShader.replace('#include <begin_vertex>',`
   #include <begin_vertex>
   vMetres=uv;vFinish=finish;vSite=position+vec3(0.,siteYOff,0.);
  `)
  s.fragmentShader=header+`
   uniform sampler2D campus_stone,campus_stone_nr,campus_wall,campus_wall_nr;
   float randRoom(vec2 p){return fract(sin(dot(p,vec2(13.71,79.23)))*4234.131);}
  `+s.fragmentShader.replace('#include <normal_fragment_maps>',`
   #include <normal_fragment_maps>
   float kind=floor(vFinish.x+.5);
   float fade=1.-smoothstep(52.,164.,length(vViewPosition));
   vec2 uvM=vMetres,dx=dFdx(uvM),dy=dFdy(uvM);
   vec3 px=dFdx(-vViewPosition),py=dFdy(-vViewPosition);
   if(kind==1.||kind==2.){
    bool stone=kind==1.;
    vec2 tc=uvM*(stone?.218:.162);
    vec3 albedo=stone?texture2D(campus_stone,tc).rgb: texture2D(campus_wall,tc).rgb;
    vec3 nr=stone?texture2D(campus_stone_nr,tc).rgb:texture2D(campus_wall_nr,tc).rgb;
    vec3 mean=stone?vec3(.1256,.0805,.0539):vec3(.1797,.1722,.1257);
    // Grayscale mineral variation avoids tinting the red and gray stone alike.
    float grain=dot(clamp(albedo/mean,.38,1.65),vec3(.26,.59,.15));
    diffuseColor.rgb*=1.+(grain-1.)*(stone?.21:.36)*fade;
    roughnessFactor=clamp(nr.b,.51,.94);
    vec3 a=cross(py,normal),b=cross(normal,px);
    vec3 tangent=a*dx.x+b*dy.x,bitangent=a*dx.y+b*dy.y;
    vec2 slope=nr.rg*2.-1.;
    float scale=inversesqrt(max(1.e-12,max(dot(tangent,tangent),dot(bitangent,bitangent))));
    normal=normalize(normal+(tangent*slope.x+bitangent*slope.y)*scale*fade*.43);
   }else if(kind==3.){
    vec3 wn=inverseTransformDirection(normal,viewMatrix);
    vec3 view=inverseTransformDirection(normalize(vViewPosition),viewMatrix);
    vec3 r=reflect(-view,wn);
    float sky=smoothstep(-.15,.28,r.y);
    float spec=pow(1.-abs(dot(view,wn)),3.);
    float room=randRoom(floor(vec2(uvM.x*.36,(vSite.y+.03)/3.95)));
    float high=fract((vSite.y-2.22)/3.95);
    vec3 inside=mix(vec3(.017,.048,.071),vec3(.084,.169,.213),room);
    // Reflect a soft treeline and a brighter upper sky. No extra scene pass.
    float trees=texture2D(campus_wall,r.xz*.84).g;
    float canopy=1.-smoothstep(-.08,.018,r.y-.09*(trees-.18));
    vec3 refl=mix(vec3(.10,.204,.212),vec3(.37,.65,.83),sky);
    refl=mix(refl,vec3(.038,.094,.080)+trees*.185,.65*canopy);
    float cloud=texture2D(campus_wall,r.xz*.29+r.y*.34).g;
    refl+=sky*(cloud-.15)*.76;
    float blind=step(.65,room)*smoothstep(.33,.36,high);
    inside+=vec3(.32,.277,.204)*blind*(.88+.11*sin(high*129.)*fade);
    diffuseColor.rgb=mix(inside,refl,.29+.33*spec+.18*high);
    totalEmissiveRadiance+=refl*(.089+.11*spec);
    roughnessFactor=.23;
   }else if(kind==4.||kind==5.){
    metalnessFactor=kind==5.?.46:.27;
    roughnessFactor=kind==5.?.36:.47;
    totalEmissiveRadiance+=diffuseColor.rgb*(kind==5.?.18:.032);
   }else if(kind==6.||kind==7.){
    totalEmissiveRadiance+=diffuseColor.rgb*(kind==6.?.16:.43);
   }
  `).replace('#include <aomap_fragment>',`
   #include <aomap_fragment>
   reflectedLight.indirectDiffuse*=1.-.48*vFinish.y;
   reflectedLight.indirectSpecular*=1.-.34*vFinish.y;
  `)
 }
 return mat
}
function bindSample(z,spec){
 if(spec.version!==2||spec.parts.length!==z.base.length)throw Error('样板与基础版本不一致')
 // One validated topology per legacy proxy. Refuse ambiguous joins.
 const used=new Set(),ids=new Set()
 const pairs=spec.parts.map(part=>{
  const matches=z.base.filter(m=>m.geometry.index.count===part.baseFaces*3&&!m.userData.protected&&m.userData.section===part.section)
  const base=matches[0],box=part.bounds
  if(matches.length!==1||used.has(base)||ids.has(part.id)||
     Math.abs(base.position.x-(box[0]+box[3])/2)>.02||Math.abs(base.position.z-(box[2]+box[5])/2)>.02)
   throw Error('楼段对应异常 '+part.id)
  used.add(base);ids.add(part.id)
  return {part,base,pivot:base.position.clone()}
 })
 for(const {base,part} of pairs)base.userData.partId=part.id
 z.sample={pairs,file:spec.file}
}
async function decodeSample(buffer,z,mat,pause){
 const a=new Int32Array(buffer)
 if(a[0]!==0x32305359||a[1]!==z.id||a[2]!==z.sample.pairs.length)throw Error('样板数据版本不兼容')
 let cur=3
 const objects=[]
 let start=performance.now()
 for(const {part,base,pivot} of z.sample.pairs){
  if(objects.length&&performance.now()-start>4){
   await pause()
   start=performance.now()
  }
  const n=a[cur++],l=a[cur++]
  if(l!==part.faces*3||n<3||cur+6*n+l>a.length)throw Error('楼段长度错误')
  const pos=new Float32Array(3*n),uv=new Float32Array(2*n),rgb=new Uint8Array(3*n),finish=new Float32Array(2*n)
  const idx=n<=65535?new Uint16Array(l):new Uint32Array(l)
  for(let k=0;k<3;k++)for(let i=k,d=0;i<3*n;i+=3)pos[i]=(d+=a[cur++])*.001
  for(let i=0,d=0;i<n;i++){
   d+=a[cur++];const tone=finishColor(d&0xffffff)
   rgb[3*i]=tone[0];rgb[3*i+1]=tone[1];rgb[3*i+2]=tone[2]
   finish[2*i]=tone[3];finish[2*i+1]=(d>>>24)/30
  }
  for(let k=0;k<2;k++)for(let i=k,d=0;i<2*n;i+=2)uv[i]=(d+=a[cur++])*.001
  for(let i=0,d=0;i<l;i++){
   d+=a[cur++];if(d<0||d>=n)throw Error('楼段索引越界')
   idx[i]=d
  }
  const g=new T.BufferGeometry()
  g.setAttribute('position',new T.BufferAttribute(pos,3))
  g.setAttribute('uv',new T.BufferAttribute(uv,2))
  g.setAttribute('color',new T.BufferAttribute(rgb,3,true))
  g.setAttribute('finish',new T.BufferAttribute(finish,2))
  g.setAttribute('siteYOff',new T.BufferAttribute(new Float32Array(n),1))
  g.setIndex(new T.BufferAttribute(idx,1))
  g.translate(-pivot.x,-pivot.y,-pivot.z)
  g.computeBoundingBox();g.computeBoundingSphere();g.computeVertexNormals()
  const mesh=new T.Mesh(g,mat)
  mesh.name=part.base;mesh.userData.zone=z.id;mesh.userData.partId=part.id
  mesh.castShadow=mesh.receiveShadow=true;mesh.visible=false
  objects.push({base,mesh})
 }
 if(cur!==a.length)throw Error('多余的楼段数据')
 return objects
}
Object.assign(api,{sampleMaterial,bindSample,decodeSample})
})(globalThis.Yushi,globalThis.THREE)
