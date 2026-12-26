;(function(api,T){
'use strict'
const {RepeatWrapping,SRGBColorSpace,TextureLoader}=T
const {surfaceDetail}=api
const {improveSurfaces}=api
// The colour maps are sRGB. Normal XY (OpenGL) and scalar roughness B are linear.
// Linear channel means from the actual exports preserve each building's Blender tint.
const maps={
 road:[.1072,.1059,.0933],lawn:[.1574,.1190,.0487],tile:[.2416,.2011,.1602],
 wall:[.1797,.1722,.1257],stone:[.1256,.0805,.0539]
}
const names=ground=>ground?['road','lawn','tile']:['wall','stone']
const samplers=ground=>names(ground).map(id=>
 `uniform sampler2D campus_${id}, campus_${id}_nr;`).join('\n')

// Derivatives are captured before branching, including along material boundaries.
// Explicit gradients keep the packed normal map on its own mip level.
const read=(id,scale,strength,relief,broken=false)=>`
 {
  vec2 tc=campusUV*${scale}, sx=campusDX*${scale}, sy=campusDY*${scale};
  vec3 rgbMap=textureGrad(campus_${id},tc,sx,sy).rgb;
  vec3 nrMap=textureGrad(campus_${id}_nr,tc,sx,sy).rgb;
  ${broken?`
   // Crossfade between offset regions to break up longitudinal seams in the asphalt.
   float offsetMix=smoothstep(.26,.74,noiseHill(tc*.79));
   vec2 alt=tc+vec2(.428,.316);
   rgbMap=mix(rgbMap,textureGrad(campus_${id},alt,sx,sy).rgb,offsetMix);
   nrMap=mix(nrMap,textureGrad(campus_${id}_nr,alt,sx,sy).rgb,offsetMix);
  `:''}
  vec3 modulation=clamp(rgbMap/vec3(${maps[id].join(',')}),vec3(.24),vec3(2.1));
  diffuseColor.rgb*=mix(vec3(1.),modulation,campusFade*${strength});
  roughnessFactor=mix(roughnessFactor,clamp(nrMap.b,.44,.98),campusFade);
  slopeXY=(nrMap.rg*2.-1.)*${relief};
 }`

function fragment(ground){
 return `
 {
  vec2 campusUV=${ground?'walks':'stone'};
  vec2 campusDX=dFdx(campusUV),campusDY=dFdy(campusUV);
  vec3 campusPX=dFdx(-vViewPosition),campusPY=dFdy(-vViewPosition);
  float campusFade=1.-smoothstep(28.,${ground?'102.':'135.'},length(vViewPosition));
  if(campusFade>.001){
   vec2 slopeXY=vec2(0.);
   ${ground?`
    if(nearPaint(base,vec3(.130,.156,.184))||nearPaint(base,vec3(.122,.157,.188)))
      ${read('road','.205','.52','.84',true)}
    else if(base.g>base.r*1.34&&base.g>base.b*1.46)
      ${read('lawn','.295','.93','1.38',true)}
    else if(nearPaint(base,vec3(.687,.624,.527))||nearPaint(base,vec3(.468,.468,.440))||nearPaint(base,vec3(.855,.792,.678)))
      ${read('tile','.244','.66','.92')}
   `:`
    if(nearPaint(base,vec3(.067,.178,.250))){
     roughnessFactor=mix(roughnessFactor,.285,campusFade);
    }else if(nearPaint(base,vec3(.467,.467,.439))||nearPaint(base,vec3(.404,.392,.373))||nearPaint(base,vec3(.310,.305,.287))||nearPaint(base,vec3(.687,.624,.527)))
      ${read('stone','.198','.48','.78')}
    else if(base.r>.16 && base.g>.084 && base.b>.042)
      ${read('wall','.142','.80','.77')}
   `}
   // Tangent axes in view space. Works on mirrored UVs and both faces of the shell.
   vec3 ca=cross(campusPY,normal),cb=cross(normal,campusPX);
   vec3 tu=ca*campusDX.x+cb*campusDY.x,tv=ca*campusDX.y+cb*campusDY.y;
   float denom=max(1.e-15,max(dot(tu,tu),dot(tv,tv)));
   float reliefFade=campusFade*(1.-smoothstep(.04,.27,max(length(campusDX),length(campusDY))));
   normal=normalize(normal+(tu*slopeXY.x+tv*slopeXY.y)*inversesqrt(denom)*reliefFade);
  }
 }
 `
}

async function loadSurfaces(textureURL){
 const loader=new TextureLoader(),uniforms={},upgrades=[]
 const anisotropy=matchMedia('(pointer: coarse)').matches?2:4
 await Promise.all(Object.keys(maps).flatMap(id=>[false,true].map(async packed=>{
  const path='textures/'+id+(packed?'-nr':'')+'.webp'
  const load=async full=>{
   const texture=await loader.loadAsync(await textureURL(path,full))
   if(!packed)texture.colorSpace=SRGBColorSpace
   texture.wrapS=texture.wrapT=RepeatWrapping
   texture.anisotropy=anisotropy
   return texture
  }
  const slot=uniforms['campus_'+id+(packed?'_nr':'')]={value:await load(false)}
  if(!api.mobile)upgrades.push(async()=>{
   const texture=await load(true)
   const previous=slot.value
   slot.value=texture
   previous.dispose()
  })
 })))
 const apply=(mat,ground=false)=>{
  surfaceDetail(mat)
  improveSurfaces(mat,ground)
  mat.roughness=.86
  mat.metalness=0
  if(!ground)mat.defaultAttributeValues.skyBlock=[0]
  const previous=mat.onBeforeCompile
  mat.customProgramCacheKey=()=>ground?'campus-pbr-ground-1':'campus-pbr-wall-1'
  mat.onBeforeCompile=(shader,renderer)=>{
   previous.call(mat,shader,renderer)
   if(!ground){
    shader.vertexShader='attribute float skyBlock;varying float skylightAO;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n skylightAO=skyBlock/30.;')
    shader.fragmentShader='varying float skylightAO;\n'+shader.fragmentShader.replace('#include <aomap_fragment>',`
      #include <aomap_fragment>
      reflectedLight.indirectDiffuse*=1.-.51*skylightAO;
      reflectedLight.indirectSpecular*=1.-.37*skylightAO;
      reflectedLight.directDiffuse*=1.-.085*skylightAO;
    `)
   }
   for(const id of names(ground))for(const suffix of ['','_nr']){
    const key='campus_'+id+suffix
    shader.uniforms[key]=uniforms[key]
   }
   // Suppress competing synthetic grout where the scanned paving has its own joints.
   shader.fragmentShader=samplers(ground)+'\n'+shader.fragmentShader
    .replace('-.26*mortar+.076*bevel','-.048*mortar+.012*bevel')
    .replace('-.155*line','-.064*line')
    .replace('#include <lights_physical_fragment>',fragment(ground)+'\n#include <lights_physical_fragment>')
  }
 }
 apply.upgrade=async()=>{
  // Keep the initial textures on network failure. Limit simultaneous GPU uploads.
  async function worker(){
   while(upgrades.length){
    const task=upgrades.shift()
    try{await task()}catch(e){console.warn('保留轻量材质',e)}
    await new Promise(done=>requestAnimationFrame(done))
   }
  }
  await Promise.all([worker(),worker()])
 }
 apply.maps=uniforms
 return apply
}

Object.assign(api,{loadSurfaces})
})(globalThis.Yushi,globalThis.THREE)
