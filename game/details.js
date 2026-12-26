;(function(api,T){
'use strict'
const {edgeField,ridgeShader}=api
// The mouth is a flat, opaque cutout in the ground pass. Objects retain their full depth.
function mouthDecal(){
 const canvas=document.createElement('canvas');canvas.width=canvas.height=1024
 const c=canvas.getContext('2d')
 function oval(x,y,w,h,color){
  c.beginPath();c.ellipse(x,y,w,h,0,0,Math.PI*2);c.fillStyle=color;c.fill()
 }
 function grad(x,y,r,colors){
  const g=c.createRadialGradient(x,y,0,x,y,r)
  colors.forEach((v,i)=>g.addColorStop(i/(colors.length-1),v));return g
 }
 const gold=grad(435,345,646,['#fff97a','#ffe332','#ffca0d','#f39702'])
 oval(512,570,460,433,'#ed9313')
 oval(512,560,457,427,gold)
 oval(512,318,375,273,gold)
 oval(512,588,390,350,'#b85317')
 oval(512,595,386,340,grad(491,502,473,['#21162b','#32172a','#601730','#b52739']))
 oval(512,785,252,121,'#c72644')
 oval(512,777,242,113,grad(470,720,236,['#ff7187','#ff4969','#e32850']))
 oval(458,740,68,17,'#ffa0a5')
 for(let s of [-1,1]){
  oval(512+s*232,333,31,45,'#fff4d4')
  oval(512+s*232,324,29,40,'#fffcec')
 }
 oval(512,226,302,135,gold)
 for(let s of [-1,1]){
  let x=512+s*157
  oval(x,202,161,173,gold)
  oval(x,181,121,129,'#c29110')
  oval(x,183,118,123,grad(x-34,119,194,['#ddf481','#94c840','#628136']))
  oval(x-s*6,193,86,100,'#212038')
  oval(x-s*6,239,63,38,'#32344e')
  oval(x-24,140,28,32,'white');oval(x+31,217,10,12,'#fffdec')
  oval(512+s*353,352,53,21,'#ffa536')
 }
 const tex=new T.CanvasTexture(canvas);tex.colorSpace=T.SRGBColorSpace
 const mesh=new T.Mesh(new T.PlaneGeometry(2.7,2.7),new T.MeshBasicMaterial({map:tex,alphaTest:.4,depthWrite:false,depthTest:false,side:T.DoubleSide,fog:false}))
 mesh.renderOrder=-4
 // UV top faces local +Z, matching the direction of travel.
 mesh.rotation.set(-Math.PI/2,0,Math.PI)
 const mouth=new T.Group();mouth.add(mesh);return mouth
}

function routeTable(lanes){
 return Object.values(lanes).map(points=>{
  const distances=[0],directions=[]
  let len=0
  for(let i=0;i<points.length;i++){
   const [x,y,z]=points[i],[u,h,v]=points[(i+1)%points.length]
   const dx=u-x,dz=v-z,d=Math.hypot(dx,dz)
   directions.push([dx/d,dz/d]);len+=d;distances.push(len)
  }
  return {points,len,distances,directions}
 })
}
function follow(a,time){
 const {points,len,distances,directions}=a.path,n=points.length
 const t=(a.phase*len+time*a.rate)%len
 let i=a.index||0
 if(t<distances[i]||t>=distances[i+1]){
  let low=0,high=n
  while(high-low>1){const k=(low+high)>>1;if(distances[k]>t)high=k;else low=k}
  i=low;a.index=i
 }
 const j=(i+1)%n,k=(i+n-1)%n
 const q=(t-distances[i])/(distances[i+1]-distances[i])
 const p=points[i],end=points[j]
 a.x=p[0]+q*(end[0]-p[0]);a.y=p[1]+q*(end[1]-p[1]);a.z=p[2]+q*(end[2]-p[2])
 const u=directions[i],v=directions[k],w=directions[j]
 a.angle=Math.atan2(u[0]+v[0]*(1-q)+w[0]*q,u[1]+v[1]*(1-q)+w[1]*q)
 a.slope=THREEclamp(Math.atan2(end[1]-points[k][1],distances[i+1]-distances[i]+(i?distances[i]-distances[i-1]:len-distances[n-1])),-.12,.12)
 a.stride=a.phase*26+time*a.rate*(a.walker?4.66:1/(a.kind==='Bus'?.37:.31))
}
const THREEclamp=T.MathUtils.clamp

function motionMaterial(){
 const m=new T.MeshLambertMaterial({vertexColors:true})
 m.onBeforeCompile=shader=>{
  shader.vertexShader='attribute float joint; attribute float stride;\n'+shader.vertexShader.replace('#include <beginnormal_vertex>',`
  #include <beginnormal_vertex>
  vec3 posed=position;
  float limb=abs(joint);
  if(limb>0.1){
    float angle=0.;vec2 pivot=vec2(0.);
    if(limb<2.5){
     float gait=sin(stride)*sign(joint);
     angle=gait*(limb<1.5?.44:-.50);
     pivot=vec2(limb<1.5?1.315:.81,0.);
     if(limb>1.5 && position.y<.427){
      float knee=.56*max(0.,cos(stride)*sign(joint));
      objectNormal.yz=mat2(cos(knee),sin(knee),-sin(knee),cos(knee))*objectNormal.yz;
      posed.yz=mat2(cos(knee),sin(knee),-sin(knee),cos(knee))*(posed.yz-vec2(.427,0.))+vec2(.427,0.);
     }
    }else if(limb>6.5){
     float glance=.17*sin(stride*.23);
     mat2 rot=mat2(cos(glance),-sin(glance),sin(glance),cos(glance));
     objectNormal.xz=rot*objectNormal.xz;posed.xz=rot*posed.xz;
    }else if(limb>5.5){
     angle=stride*.34*1.7;pivot=vec2(.565,.027);
    }else if(limb>4.5){
     angle=stride;pivot=vec2(.34,sign(joint)*.63);
    }else{
     angle=stride;
     pivot=vec2(limb<3.5?.31:.37,sign(joint)*.658*(limb<3.5?1.94:3.27));
    }
    objectNormal.yz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*objectNormal.yz;
    posed.yz=mat2(cos(angle),sin(angle),-sin(angle),cos(angle))*(posed.yz-pivot)+pivot;
  }`).replace('#include <begin_vertex>','vec3 transformed=posed;')
 }
 return m
}

function surfaceDetail(mat){
 mat.onBeforeCompile=shader=>{
  shader.vertexShader='uniform sampler2D edgeField; varying vec3 atWorld;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n atWorld=(modelMatrix*vec4(position,1.)).xyz;float e=texture2D(edgeField,atWorld.xz/(15.*float(textureSize(edgeField,0).x))+.5).r*255.;transformed.y-=smoothstep(87.,222.,e)*160.;')
  shader.uniforms.edgeField=edgeField
  shader.fragmentShader=ridgeShader+'\nuniform sampler2D edgeField; varying vec3 atWorld;\n'+shader.fragmentShader.replace('#include <color_fragment>',`
   #include <color_fragment>
   vec3 base=diffuseColor.rgb;
   vec2 uvw=atWorld.xz;
   float closeRange=1.-smoothstep(25.,125.,distance(cameraPosition,atWorld));
   if(base.g>base.r*1.34&&base.g>base.b*1.46){
    float stripes=sin(uvw.x*.81+uvw.y*.45);
    diffuseColor.rgb*=.98+.017*stripes+.009*sin(uvw.y*.51);
   }
   if(distance(base,vec3(.13,.157,.184))<.018){
    float grain=fract(sin(dot(floor(uvw*12.),vec2(17.71,23.1)))*4217.73);
    diffuseColor.rgb*=1.+(grain-.5)*.055*closeRange*(1.-smoothstep(.035,.13,length(fwidth(uvw))));
   }
   if(distance(base,vec3(.067,.178,.25))<.023){
    float panel=fract((atWorld.y+.06)/3.6);
    diffuseColor.rgb=mix(vec3(.044,.121,.173),vec3(.176,.375,.50),.24+.62*panel+.09*sin(uvw.x*.36+uvw.y*.36));
   }
   if(distance(base,vec3(.102,.49,.546))<.036){
    diffuseColor.rgb*=1.+.04*sin(uvw.x*.74+uvw.y*.5)+.06*sin(uvw.y*1.04);
   }
   float edge=texture2D(edgeField,uvw/(15.*float(textureSize(edgeField,0).x))+.5).r*255.;
   float blend=smoothstep(2.,78.,edge);`).replace('#include <fog_fragment>',`
   #include <fog_fragment>
   if(blend>0.)gl_FragColor.rgb=mix(gl_FragColor.rgb,ridgeTint(atWorld,vec3(0.,1.,0.),edge),blend);`)
 }
}

Object.assign(api,{mouthDecal,routeTable,follow,motionMaterial,surfaceDetail})
})(globalThis.Yushi,globalThis.THREE)
