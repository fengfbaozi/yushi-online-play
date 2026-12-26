;(function(api,T){
'use strict'
// A second, small depth pass for moving silhouettes. Only dynamic renderables
// are in layer 1. The wide shadow map for the environment stays cached.
function movingShadow(scene,renderer,road,player,prefabs,touch){
 const n=touch?512:1024,side=touch?16:27
 const camera=new T.OrthographicCamera(-side,side,side,-side,1,104)
 camera.layers.set(1)
 player.traverse(o=>{if(o.isMesh&&!o.material.map?.isCanvasTexture)o.layers.enable(1)})
 for(const list of prefabs.values())list.mesh.layers.enable(1)
 const depth=new T.DepthTexture(n,n)
 const target=new T.WebGLRenderTarget(n,n,{depthTexture:depth})
 const material=new T.MeshDepthMaterial({side:T.DoubleSide,colorWrite:false})
 const vp=new T.Matrix4(),weight={value:0}
 const before=road.onBeforeCompile
 road.onBeforeCompile=(shader,r)=>{
  before(shader,r)
  Object.assign(shader.uniforms,{movingDepth:{value:depth},movingVP:{value:vp},movingWeight:weight})
  shader.fragmentShader='uniform highp sampler2D movingDepth;uniform mat4 movingVP;uniform float movingWeight;\n'+shader.fragmentShader
   .replace('#include <aomap_fragment>',`
    #include <aomap_fragment>
    vec3 mv=(movingVP*vec4(atWorld,1.)).xyz*.5+.5;
    float rad=max(abs(mv.x-.5),abs(mv.y-.5));
    if(rad<.499 && movingWeight>.001){
     vec2 stepUV=vec2(1./float(textureSize(movingDepth,0).x));
     float occult=0.;
     for(int i=-1;i<=1;i++)for(int j=-1;j<=1;j++){
      vec2 p=mv.xy+stepUV*vec2(float(i),float(j))*.8;
      occult+=step(texture2D(movingDepth,p).r+.00019,mv.z);
     }
     float occlusion=movingWeight*(1.-smoothstep(.385,.499,rad))*occult/9.;
     reflectedLight.directDiffuse*=1.-.93*occlusion;
     reflectedLight.directSpecular*=1.-.89*occlusion;
     reflectedLight.indirectDiffuse*=1.-.07*occlusion;
    }`)
 }
 let last=-1
 const update=function(clock,p,over,choice){
  weight.value=over||choice===2?0:1
  if(!weight.value||clock>=last&&clock-last<(touch?.067:.025))return
  last=clock
  const prev=renderer.getRenderTarget(),old=scene.overrideMaterial
  camera.position.copy(p).add(new T.Vector3(-30,35,-9))
  camera.lookAt(p);camera.updateMatrixWorld()
  vp.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse)
  const need=renderer.shadowMap.needsUpdate
  try{
   renderer.shadowMap.needsUpdate=false;renderer.setRenderTarget(target)
   scene.overrideMaterial=material;renderer.render(scene,camera)
  }finally{
   scene.overrideMaterial=old;renderer.shadowMap.needsUpdate=need;renderer.setRenderTarget(prev)
  }
 }
 update.invalidate=()=>{last=-1}
 return update
}

Object.assign(api,{movingShadow})
})(globalThis.Yushi,globalThis.THREE)
