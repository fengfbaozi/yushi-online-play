;(function(api,T){
'use strict'
const {BufferAttribute,DataTexture,RedFormat,RepeatWrapping,LinearFilter,LinearMipmapLinearFilter}=T
// Blender's export keeps the two triangles of each glass pane connected, but
// adjacent rooms don't share vertices. Recover local UVs for those panes once.
// 4 bytes per vertex in buildings with glazing. No extra meshes or draw calls.
function prepareFacade(geo){
 const p=geo.attributes.position.array,c=geo.attributes.color.array,idx=geo.index.array
 const n=geo.attributes.position.count
 let parent
 for(let i=0;i<n;i++){
  const j=i*3
  if(c[j]!==17||c[j+1]!==45||c[j+2]!==64)continue
  if(!parent)parent=new Int32Array(n).fill(-1)
  parent[i]=i
 }
 if(!parent)return 0
 const root=i=>{
  while(parent[i]!==i){parent[i]=parent[parent[i]];i=parent[i]}
  return i
 }
 for(let i=0;i<idx.length;i+=3){
  const a=idx[i],b=idx[i+1],d=idx[i+2]
  if(parent[a]<0||parent[b]<0||parent[d]<0)continue
  const id=root(a)
  parent[root(b)]=id;parent[root(d)]=id
 }
 const groups=new Map()
 for(let i=0;i<n;i++)if(parent[i]>=0){
  const id=root(i)
  let group=groups.get(id)
  if(!group){group=[];groups.set(id,group)}
  group.push(i)
 }
 const info=new Uint8Array(n*4)
 let count=0
 for(const [id,ids] of groups){
  if(ids.length<3||ids.length>14)continue
  let x0=1e5,y0=1e5,z0=1e5,x1=-1e5,y1=-1e5,z1=-1e5
  for(const i of ids){
   const j=i*3
   x0=Math.min(x0,p[j]);y0=Math.min(y0,p[j+1]);z0=Math.min(z0,p[j+2])
   x1=Math.max(x1,p[j]);y1=Math.max(y1,p[j+1]);z1=Math.max(z1,p[j+2])
  }
  const w=Math.hypot(x1-x0,z1-z0),h=y1-y0
  if(w<.35||h<.38||w>22||h>5.3)continue
  const axis=x1-x0>=z1-z0?0:2,span=axis?z1-z0:x1-x0
  const panes=Math.min(14,Math.max(1,Math.round(w/1.06)))
  const seed=((Math.imul(id,2654435761)>>>24)^Math.floor((x1+y1*3+z1*9)*5))&255
  for(const i of ids){
   info[4*i]=Math.round(255*(p[3*i+axis]-(axis?z0:x0))/span)
   info[4*i+1]=Math.round(255*(p[3*i+1]-y0)/h)
   info[4*i+2]=panes
   info[4*i+3]=seed
  }
  count++
 }
 if(count)geo.setAttribute('pane',new BufferAttribute(info,4,true))
 return count
}

// Deterministic, tiled noise. Hardware mipmaps filter the grain at grazing angles.
let grain
function surfaceGrain(){
 if(grain)return grain
 const bytes=new Uint8Array(128*128)
 let seed=73297
 for(let i=0;i<bytes.length;i++){
  seed=Math.imul(seed,1664525)+1013904223|0
  bytes[i]=seed>>>24
 }
 grain=new DataTexture(bytes,128,128,RedFormat)
 grain.wrapS=grain.wrapT=RepeatWrapping
 grain.generateMipmaps=true
 grain.magFilter=LinearFilter;grain.minFilter=LinearMipmapLinearFilter
 grain.needsUpdate=true
 return grain
}

const functions=`
 uniform sampler2D uCampusGrain;
 float surfaceNoise(vec2 p){return texture2D(uCampusGrain,p*(1./128.)).r-.5;}
 float jointLine(float d,float halfWidth,float aa){
  return 1.-smoothstep(max(halfWidth-aa,0.),halfWidth+aa,d);
 }
 // Fade individual mortar lines as they approach the size of one pixel.
 float panelLines(vec2 p,vec2 halfWidth,vec2 pixel){
  vec2 d=.5-abs(fract(p)-.5);
  vec2 aa=max(.0004*vec2(1.),pixel*.62);
  vec2 mask=(1.-smoothstep(max(vec2(0.),halfWidth-aa),halfWidth+aa,d))
        *(1.-smoothstep(halfWidth*1.8,halfWidth*7.,aa));
  return max(mask.x,mask.y);
 }
 bool nearPaint(vec3 a,vec3 b){
  vec3 v=a-b;
  return dot(v,v)<.00008;
 }
`

const paving=`
 vec2 walks=uvw*mat2(.719,.694,-.694,.719);
 vec2 pixels=fwidth(walks);
 float detailFade=1.-smoothstep(55.,180.,length(cameraPosition-atWorld));
 if(detailFade>.001){
  float fine=surfaceNoise(uvw*36.);
  float patches=surfaceNoise(uvw*.23);
  if(nearPaint(base,vec3(.130,.156,.184))){
   // Asphalt with fine aggregate, slower colour variation and a cool sky sheen.
   float grain=surfaceNoise(walks*6.9);
   float grazing=1.-min(1.,abs(normal.z));
   diffuseColor.rgb*=1.+detailFade*(fine*.32+grain*.091+patches*.096);
   diffuseColor.rgb+=vec3(.009,.014,.020)*detailFade*grazing*grazing;
  }else if(nearPaint(base,vec3(.687,.624,.527))||nearPaint(base,vec3(.468,.468,.440))){
   vec2 spacing=vec2(1.35,2.70);
   vec2 slabs=walks*spacing;
   slabs.x+=.5*mod(floor(slabs.y),2.);
   float mortar=panelLines(slabs,vec2(.009,.018),pixels*spacing);
   float tile=(hashHill(floor(slabs))-.5)*(1.-smoothstep(.04,.32,pixels.y));
   float bevel=panelLines(slabs+vec2(.014,.028),vec2(.006,.012),pixels*spacing);
   diffuseColor.rgb*=1.+detailFade*(fine*.095+patches*.058+.083*tile-.26*mortar+.076*bevel);
  }else if(base.g>base.r*1.34&&base.g>base.b*1.46){
   float grass=surfaceNoise(walks*vec2(18.,7.));
   float clump=surfaceNoise(uvw*1.15);
   diffuseColor.rgb*=1.+detailFade*(.23*grass+.12*clump+.24*patches+.18*fine);
   diffuseColor.rgb+=vec3(.037,.009,-.024)*patches*detailFade;
  }else if(nearPaint(base,vec3(.102,.491,.546))){
   vec2 ripple=walks*vec2(.85,4.7);
   float crest=surfaceNoise(ripple)+.5*surfaceNoise(uvw*vec2(.74,8.));
   diffuseColor.rgb*=1.+detailFade*.14*crest;
  }else{
   diffuseColor.rgb*=1.+.07*fine*detailFade;
  }
 }
`

const facade=`
 vec3 wn=inverseTransformDirection(normal,viewMatrix);
 vec3 view=normalize(cameraPosition-atWorld);
 float wall=1.-smoothstep(.22,.75,abs(wn.y));
 vec2 stone=abs(wn.x)>abs(wn.z)?vMasonry.zy:vMasonry.xy;
 if(wall<.5)stone=vMasonry.xz;
 vec2 footprint=fwidth(stone);
 float distanceFade=1.-smoothstep(68.,202.,length(cameraPosition-atWorld));
 vec2 paneUV=vPane.xy;
 bool mapped=vPane.z>.001;
 float paneCount=mapped?floor(vPane.z*255.+.5):1.;
 if(!mapped)paneUV=stone/vec2(1.32,3.6);
 vec2 grid=paneUV*vec2(paneCount,1.);
 vec2 cellPixel=max(vec2(.0002),fwidth(grid));
 if(nearPaint(base,vec3(.067,.178,.250))&&wall>.6){
  vec2 cell=fract(grid);
  float room=mapped?vPane.w:.49;
  float high=cell.y;
  float spec=1.-abs(dot(wn,view));
  vec3 ray=reflect(-view,wn);
  float sky=smoothstep(-.14,.26,ray.y);
  float wisps=surfaceNoise(ray.xz*5.+ray.y*3.);
  vec3 reflected=mix(vec3(.08,.157,.146),vec3(.36,.61,.733),sky);
  reflected+=vec3(.115,.10,.079)*wisps*sky;
  vec3 inside=mix(vec3(.039,.103,.145),vec3(.101,.207,.286),room);
  float top=smoothstep(.75,.785,high);
  float curtain=step(.73,room)*smoothstep(.58-.37*room,.61-.37*room,high);
  float blind=1.-smoothstep(.012,.06,cellPixel.y);
  inside+=distanceFade*vec3(.214,.181,.116)*curtain*(.81+.12*blind*sin(high*125.));
  vec3 glass=mix(inside,reflected,.21+.31*spec*spec+.13*high);
  glass*=.92+.13*high+.075*top;
  float bar=panelLines(grid,vec2(.024,.024),cellPixel);
  float transom=jointLine(abs(high-.765),.010,cellPixel.y*.59)*(1.-smoothstep(.021,.085,cellPixel.y));
  float trim=max(bar,transom);
  float edge=panelLines(grid-vec2(.019,.009),vec2(.013,.011),cellPixel);
  float seal=panelLines(grid,vec2(.052,.042),cellPixel);
  vec3 frame=mix(vec3(.164,.208,.229),vec3(.53,.565,.55),edge);
  glass=mix(glass*(1.-.34*seal),frame,trim);
  diffuseColor.rgb=mix(vec3(.086,.183,.243),glass,distanceFade);
  totalEmissiveRadiance+=reflected*(.032+.045*spec)*(1.-trim)*distanceFade;
 }else if(distanceFade>.001){
  float fine=surfaceNoise(stone*31.);
  float aggregate=surfaceNoise(stone*5.3);
  float stain=surfaceNoise(stone*vec2(.68,.18));
  if(nearPaint(base,vec3(.855,.791,.68))||nearPaint(base,vec3(.687,.624,.527))||nearPaint(base,vec3(.468,.468,.44))){
   vec2 pitch=wall>.5?vec2(.83,1.66):vec2(.74,1.48);
   float line=panelLines(stone*pitch,vec2(.004,.009),footprint*pitch);
   diffuseColor.rgb*=1.+distanceFade*(.066*stain+.05*aggregate+.077*fine-.155*line);
  }else if(nearPaint(base,vec3(.571,.202,.107))||nearPaint(base,vec3(.468,.147,.08))){
   vec2 pitch=vec2(3.7,10.);
   vec2 bricks=stone*pitch;
   bricks.x+=.5*mod(floor(bricks.y),2.);
   float mortar=panelLines(bricks,vec2(.021,.052),footprint*pitch);
   float brick=(hashHill(floor(bricks))-.5)*(1.-smoothstep(.015,.12,footprint.y));
   diffuseColor.rgb*=1.+distanceFade*(.11*stain+.14*brick+.1*fine);
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.73,.585,.458),.45*mortar*distanceFade);
  }else if(nearPaint(base,vec3(.127,.178,.216))||nearPaint(base,vec3(.122,.156,.188))){
   float seam=panelLines(stone*vec2(1.48,.34),vec2(.013,.005),footprint*vec2(1.48,.34));
   diffuseColor.rgb*=1.+distanceFade*(.089*stain+.11*fine-.18*seam);
  }
 }
`

function improveSurfaces(mat,ground=false){
 const previous=mat.onBeforeCompile
 // Flat and translucent building materials share this program variant.
 mat.customProgramCacheKey=()=>ground?'campus-paving-1':'campus-facade-1'
 if(!ground)mat.defaultAttributeValues={...mat.defaultAttributeValues,pane:[0,0,0,0]}
 mat.onBeforeCompile=(shader,renderer)=>{
  previous.call(mat,shader,renderer)
  shader.uniforms.uCampusGrain={value:surfaceGrain()}
  if(!ground){
   const vary='varying vec4 vPane; varying vec3 vMasonry;\n'
   shader.vertexShader='attribute vec4 pane;\n'+vary+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvPane=pane;vMasonry=position;')
   shader.fragmentShader=vary+shader.fragmentShader
  }
  // The existing surface hook has already supplied base, uvw and hashHill.
  shader.fragmentShader=shader.fragmentShader.replace('void main() {',functions+'\nvoid main() {')
    .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+(ground?paving:facade))
 }
}

Object.assign(api,{prepareFacade,improveSurfaces})
})(globalThis.Yushi,globalThis.THREE)
