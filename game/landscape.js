;(function(api,T){
'use strict'

// The regular Blender grid carries distance beyond the playable boundary, in metres.
const edgeField={value:null}
const ridgeShader=`
  float hashHill(vec2 p){
    vec3 a=fract(p.xyx*.1031);
    a+=dot(a,a.yzx+33.33);
    return fract((a.x+a.y)*a.z);
  }
  float noiseHill(vec2 p){
    vec2 q=floor(p),f=fract(p);f=f*f*(3.-2.*f);
    return mix(mix(hashHill(q),hashHill(q+vec2(1,0)),f.x),
               mix(hashHill(q+vec2(0,1)),hashHill(q+1.),f.x),f.y);
  }
  vec3 ridgeTint(vec3 world,vec3 norm,float beyond){
   float d=length(world.xz-cameraPosition.xz);
   float high=smoothstep(90.,740.,cameraPosition.y);
   float ridge=smoothstep(45.,510.,beyond);
   float light=mix(.725,dot(normalize(norm),normalize(vec3(-.45,.72,.64))),smoothstep(100.,238.,beyond));
   vec2 uv=world.xz;
   float n=noiseHill(uv*.011)*.49+noiseHill(uv*.024)*.26+noiseHill(uv*.057)*.15+noiseHill(uv*.15)*.10;
   n+=.09*(noiseHill(uv*.36)-.5)*(1.-smoothstep(95.,285.,d));
   vec3 low=mix(vec3(.105,.272,.136),vec3(.356,.489,.211),n);
   vec3 c=mix(low,vec3(.081,.216,.26),ridge);
   c*=.48+.61*light+.23*n;
   float canopy=smoothstep(.42,.7,noiseHill(uv*.025)+.35*noiseHill(uv*.09));
   c=mix(c,vec3(.073,.225,.134),canopy*.58*(1.-ridge));
   float valley=1.-smoothstep(-10.,64.+.077*beyond,world.y);
   float wisps=noiseHill(uv*vec2(.004,.009))*.72+noiseHill(uv*.015)*.28;
   float haze=.055+.32*valley*wisps+.43*smoothstep(110.,820.,beyond);
   haze+=.25*smoothstep(.48,.83,wisps)*smoothstep(70.,260.,beyond);
   float farMist=mix(smoothstep(340.,1650.,d),smoothstep(400.,1710.,beyond),high);
   c=mix(c,vec3(.632,.795,.848),min(.9,haze));
   c=mix(c,vec3(.652,.83,.914),farMist*.89);
   c=mix(c,vec3(.77,.89,.955),smoothstep(1990.,2620.,max(abs(uv.x),abs(uv.y))));
   return c;
  }`
function hills(geo,distances,n){
 const pixels=Uint8Array.from(distances,d=>Math.min(255,Math.round(d)))
 const map=new T.DataTexture(pixels,n,n,T.RedFormat)
 map.magFilter=map.minFilter=T.LinearFilter;map.needsUpdate=true
 edgeField.value=map
 geo.setAttribute('outside',new T.BufferAttribute(distances,1))
 const mat=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:`
  attribute float outside;
  varying float beyond; varying vec3 world; varying vec3 norm;
  void main(){
   world=position;norm=normal;beyond=outside;
   gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
  }`,
  fragmentShader:`
  varying float beyond; varying vec3 world; varying vec3 norm;
  ${ridgeShader}
  void main(){
   vec3 c=ridgeTint(world,norm,beyond);
   gl_FragColor=vec4(c,1.);
  }`
 })
 const o=new T.Mesh(geo,mat);o.renderOrder=-11;return o
}

// Soften the shadow-map edge before the camera crosses the next shadow tile.
function softShadowEdge(){
 T.ShaderChunk.shadowmap_pars_fragment=T.ShaderChunk.shadowmap_pars_fragment.replace(
 'return mix( 1.0, shadow, shadowIntensity );',
 'return mix( 1.0, shadow, shadowIntensity * (1.0-smoothstep(.29,.49,length(shadowCoord.xy-.5))) );')
}

Object.assign(api,{edgeField,ridgeShader,hills,softShadowEdge})
})(globalThis.Yushi,globalThis.THREE)
