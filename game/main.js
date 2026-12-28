;(function(api,T){
'use strict'
const {hills,softShadowEdge}=api
const {mouthDecal,routeTable,follow,motionMaterial,surfaceDetail}=api
const {GLTFLoader}=T
const $=id=>document.getElementById(id),V=T.Vector3,clamp=T.MathUtils.clamp
const {attachCharacters}=api
const {unpack,url,data,textureURL,progress,audioClips}=api
const {atlas}=api
const {meadow}=api
const {createFoliage}=api
const {physics,cleanRoutes}=api
const {waterWorld}=api
const {createZones}=api
const {loadSurfaces}=api
const {movingShadow}=api
const {prepareFacade}=api
const touch=matchMedia('(pointer:coarse)').matches
let mapUI,drivingPointer=null
function bootError(title,message){
 const layer=$('loading');layer.hidden=false
 const div=document.createElement('section');div.className='boot-error'
 const name=document.createElement('h2');name.textContent=title
 const detail=document.createElement('div');detail.textContent=message
 const retry=document.createElement('button');retry.textContent='重新载入';retry.onclick=()=>location.reload()
 div.append(name,detail,retry)
 if(touch&& !api.lite){
  const light=document.createElement('button')
  light.textContent='切换轻量模式';light.onclick=()=>location.search='?lite=1'
  div.append(light)
 }
 layer.replaceChildren(div)
}
async function start(){
const canvas=document.createElement('canvas')
const gl=canvas.getContext('webgl2',{antialias:false,alpha:false,powerPreference:'high-performance'})
if(!gl){
 bootError('无法创建 WebGL 2 画面','请用系统浏览器打开，确认支持 WebGL 2 和硬件加速。可先关闭其他 3D 页面。')
 return
}
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();bootError('显卡上下文已中断','浏览器暂时释放了 3D 画面。请在显卡资源空闲后重新载入。')})
progress(4,'正在载入新校门')
const core=Promise.all([
 data('points.json'),data('roads.json'),
 unpack('play.gz'),
 unpack('actors.glb').then(b=>new GLTFLoader().parseAsync(b,'')),
 loadSurfaces(textureURL),
 data('district-rails.json').catch(e=>{console.warn('保留原校园围栏',e);return []})
])
const map=new Image();map.src=url('light.webp')
const sounds=audioClips()

const scene=new T.Scene(), camera=new T.PerspectiveCamera(53,1,.15,3000)
const renderer=new T.WebGLRenderer({canvas,context:gl,antialias:false,powerPreference:'high-performance'})
document.body.append(canvas)
renderer.shadowMap.enabled=!api.lite;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false
const sun=new T.DirectionalLight(0xffefd2,2.82)
scene.add(new T.HemisphereLight(0xdaebff,0xffe5db,1.56),sun,sun.target)
sun.castShadow=!api.lite;sun.shadow.mapSize.setScalar(touch?1024:3072)
Object.assign(sun.shadow.camera,{left:-78,right:78,top:78,bottom:-78,near:1,far:350});sun.shadow.normalBias=.043;sun.shadow.bias=-.00012
scene.fog=new T.FogExp2(0xdceef6,.00265)
const daylight={value:0}
const sky=new T.Mesh(new T.SphereGeometry(2350,48,32),new T.ShaderMaterial({uniforms:{skyTime:daylight},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 p;void main(){p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:`
varying vec3 p;uniform float skyTime;
float h(vec2 a){return fract(sin(dot(a,vec2(41.33,71.23)))*15731.3);}
float noise(vec2 a){vec2 b=floor(a),f=fract(a);f=f*f*(3.-2.*f);return mix(mix(h(b),h(b+vec2(1,0)),f.x),mix(h(b+vec2(0,1)),h(b+1.),f.x),f.y);}
void main(){vec3 d=normalize(p);float y=max(d.y,0.);vec3 c=mix(vec3(.88,.946,.974),vec3(.25,.62,.91),pow(min(y*1.4,1.),.57));
vec2 a=d.xz/(y+.05)*2.+skyTime*vec2(.0025,.00084);float f=noise(a)*.52+noise(a*2.3)*.28+noise(a*5.)*.14+noise(a*12.)*.06;
float clouds=smoothstep(.51,.726,f+.036*(noise(a*31.)-.5))*smoothstep(.03,.23,y);
vec3 cloud=mix(vec3(.77,.847,.926),vec3(1.,.995,.964),smoothstep(.53,.685,f+.085*noise(a*6.+1.42)));
c=mix(c,cloud,clouds*.94);gl_FragColor=vec4(pow(c,vec3(2.2)),1.);}`}))
softShadowEdge();sky.renderOrder=-100;scene.add(sky)
const [points,roadData,buf,model,applySurface,railRuns]=await core
await new Promise(resolve=>requestAnimationFrame(resolve))
progress(64,'正在还原校园建筑')
const arr=new Uint8Array(buf),items=[],tiles=[],floors=[],mat=new T.MeshStandardMaterial({vertexColors:true,roughness:.85,side:T.DoubleSide,flatShading:true}),col=new T.Color()
const roadMaterial=mat.clone()
applySurface(mat);applySurface(roadMaterial,true)
const palette=new Map()
let cursor=0
// Signed delta values use zigzag varints. Read directly without expanding a 48 MB array.
function readInt(){
 let value=0,shift=0,b
 do{
  if(cursor>=arr.length||shift>28)throw Error('校园模型数据损坏')
  b=arr[cursor++];value|=(b&127)<<shift;shift+=7
 }while(b&128)
 return (value>>>1)^-(value&1)
}
const count=readInt()
for(let k=0;k<count;k++){
 if(k%(api.lite?90:200)===0){
  progress(64+Math.floor(12*k/count),'正在还原校园建筑')
  await new Promise(resolve=>requestAnimationFrame(resolve))
 }
 const section=readInt(),y=readInt(),g=readInt(),s=readInt(),n=readInt(),l=readInt()
 const outside=g===4?new Float32Array(n):null
 const pos=new Float32Array(n*3),rgb=new Uint8Array(n*3),indices=n<65536?new Uint16Array(l):new Uint32Array(l)
 for(let j=0;j<4;j++){
  let v=0
  for(let i=0;i<n;i++){
   v+=readInt()
   if(j==3){
    if(outside){outside[i]=v*.1;continue}
    let tint=palette.get(v)
    if(!tint){col.setHex(v);tint=[Math.round(255*col.r),Math.round(255*col.g),Math.round(255*col.b)];palette.set(v,tint)}
    rgb[i*3]=tint[0];rgb[i*3+1]=tint[1];rgb[i*3+2]=tint[2]
    if(g===1&&(v===0xfaf6e9||v===0xe7ad43))pos[i*3+1]+=.018
    if(g===0&&v===0xc76b59)pos[i*3+1]+=.027
    if(g===0&&v===0xfaf6e9)pos[i*3+1]+=.048
   }
   else pos[i*3+[0,2,1][j]]=v/s*(j==1?-1:1)
  }
 }
 for(let i=0,v=0;i<l;i++)indices[i]=v+=readInt()
 let geo=new T.BufferGeometry()
 geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('color',new T.BufferAttribute(rgb,3,true));geo.setIndex(new T.BufferAttribute(indices,1));geo.computeVertexNormals();geo.computeBoundingBox();geo.computeBoundingSphere()
 if(outside){scene.add(hills(geo,outside,y));continue}
 let mesh=new T.Mesh(geo,g===1||g===3?roadMaterial:mat);mesh.castShadow=g!==1;mesh.receiveShadow=true;scene.add(mesh);tiles.push(mesh);mesh.userData.lod=y;mesh.userData.section=section
 if(g===3)mesh.userData.protected=true
 else if(g===1){mesh.renderOrder=-10;floors.push(mesh)}
 else{
  const box=geo.boundingBox,center=box.getCenter(new V()),size=box.getSize(new V())
  const x=center.x,y=box.min.y,z=center.z
  geo.translate(-x,-y,-z);if(g===0)prepareFacade(geo);mesh.position.set(x,y,z)
  const r=section?Math.max(4,Math.sqrt(size.x*size.z)*.31):g===2?Math.max(1.05,Math.max(size.x,size.z)*.22):Math.max(.45,Math.max(size.x,size.z)*.45)
  items.push({section,kind:g===2?'Fence':'Architecture',mesh,x,y,z,r,h:Math.max(size.y,.75),points:Math.round(5+Math.min(240,r*4.5))})
 }
}
const [trees,rows,boundary,lanes]=JSON.parse(new TextDecoder().decode(arr.subarray(cursor)))
progress(76,'正在栽植树木与准备湖面')
await new Promise(resolve=>requestAnimationFrame(resolve))
// Floor geometry is static, indexed and already in world space. Keep the original
// double-sided triangle test and take the highest surface, including bridge decks.
const down=new T.Ray(new V(),new V(0,-1,0))
const floorCells=new Map(),pa=new V(),pb=new V(),pc=new V(),contactPoint=new V()
const cellCoord=x=>Math.floor(x/8)
for(const {geometry} of floors){
 const {min,max}=geometry.boundingBox
 const tile={geometry,byCell:null}
 for(let i=cellCoord(min.x);i<=cellCoord(max.x);i++){
  for(let j=cellCoord(min.z);j<=cellCoord(max.z);j++){
   const key=i*65536+j
   if(!floorCells.has(key))floorCells.set(key,[])
   floorCells.get(key).push(tile)
  }
 }
}
function indexFloor(g){
 const pos=g.attributes.position.array,idx=g.index.array,byCell=new Map()
 for(let k=0;k<idx.length;k+=3){
  const a=idx[k]*3,b=idx[k+1]*3,c=idx[k+2]*3
  const left=cellCoord(Math.min(pos[a],pos[b],pos[c])),right=cellCoord(Math.max(pos[a],pos[b],pos[c]))
  const top=cellCoord(Math.min(pos[a+2],pos[b+2],pos[c+2])),bottom=cellCoord(Math.max(pos[a+2],pos[b+2],pos[c+2]))
  for(let i=left;i<=right;i++)for(let j=top;j<=bottom;j++){
   const key=i*65536+j
   if(!byCell.has(key))byCell.set(key,[])
   byCell.get(key).push(k)
  }
 }
 return byCell
}
function height(x,z){
 down.origin.set(x,250,z)
 let best=-100
 const key=cellCoord(x)*65536+cellCoord(z),list=floorCells.get(key)
 if(!list)return best
 for(const tile of list){
  const g=tile.geometry,{min,max}=g.boundingBox
  if(x<min.x||x>max.x||z<min.z||z>max.z||max.y<=best)continue
  const offsets=(tile.byCell??=indexFloor(g)).get(key)
  if(!offsets)continue
  const v=g.attributes.position.array,t=g.index.array
  for(const k of offsets){
   pa.fromArray(v,t[k]*3);pb.fromArray(v,t[k+1]*3);pc.fromArray(v,t[k+2]*3)
   if(down.intersectTriangle(pa,pb,pc,false,contactPoint))best=Math.max(best,contactPoint.y)
  }
 }
 return best
}
let seed=28
const rand=()=>((seed=Math.imul(seed,1664525)+1013904223>>>0)/4294967296)
const local=(u,v)=>[-620.3+.719*u+.694*v,613.8+.694*u-.719*v]
const proto=n=>model.scene.getObjectByName(n)
const actor=new T.Group(),avatar=proto('Frog'),cat=proto('Cat'),mouth=mouthDecal()
const player=new T.Group()
actor.add(avatar);player.add(actor,cat,mouth);scene.add(player)
for(let o of [cat,mouth]){o.position.set(0,0,0);o.visible=false}
cat.scale.setScalar(.91)
const updateWater=waterWorld({scene,renderer,camera,floors,player})
const tmp=new T.Object3D(),solid=new T.MeshLambertMaterial({vertexColors:true}),prefabs=new Map()
function template(name){
 const src=proto(name);src.position.set(0,0,0);src.updateMatrixWorld(true)
 let p=[],c=[],n=[],joints=[]
 src.traverse(o=>{
  if(!o.isMesh)return
  const g=(o.geometry.index?o.geometry.toNonIndexed():o.geometry.clone()).applyMatrix4(o.matrixWorld)
  const base=o.material.color
  for(let i=0;i<g.attributes.position.array.length;i++)p.push(g.attributes.position.array[i])
  for(let i=0;i<g.attributes.normal.array.length;i++)n.push(g.attributes.normal.array[i])
  let joint=0
  for(let node=o;node&&node!==src;node=node.parent){
   if(/^Arm[LR]/.test(node.name))joint=node.name[3]==='L'?1:-1
   if(/^Leg[LR]/.test(node.name))joint=node.name[3]==='L'?2:-2
   if(/^Wheel[FR]/.test(node.name))joint=(node.name[5]==='F'?1:-1)*(name==='Bus'?4:3)
   if(/^BikeFront/.test(node.name))joint=5
   if(/^BikeRear/.test(node.name))joint=-5
   if(/^BikeCrank/.test(node.name))joint=6
   if(/^Head_Walker/.test(node.name))joint=7
  }
  for(let j=0;j<g.attributes.position.count;j++){
   let a=joint
   joints.push(a);c.push(base.r,base.g,base.b)
  }
  g.dispose()
 })
 const g=new T.BufferGeometry()
 for(let [k,b] of [['position',p],['normal',n],['color',c]])g.setAttribute(k,new T.Float32BufferAttribute(b,3))
 g.setAttribute('joint',new T.Float32BufferAttribute(joints,1));return g
}
const sizes={Cone:.38,Ball:.33,Bin:.53,BlueBin:.53,Crate:.62,Bike:.94,Bench:1.23,Lamp:.75,Car:2.05,Taxi:2.05,Bus:3.26}
const values={Cone:2,Ball:2,Bin:4,BlueBin:4,Crate:3,Bike:6,Bench:8,Lamp:7,Car:14,Taxi:14,Bus:22}
const paths=routeTable(cleanRoutes(lanes)),movingMat=motionMaterial()
api.campusTraffic(rows,paths)
let dynamic=[]
for(let [kind,x,y,z,angle,pathId,phase,rate] of rows){
 if(!prefabs.has(kind))prefabs.set(kind,[])
 const item={kind,x,y,z,angle,r:sizes[kind]||.43,points:values[kind]||5,h:kind==='Lamp'?5:kind==='Bus'?2.3:1.4}
 if(pathId!==undefined){
  Object.assign(item,{walker:kind.startsWith('Walker'),path:paths[pathId],rate,phase})
  follow(item,0)
  dynamic.push(item)
 }
 prefabs.get(kind).push(item);items.push(item)
}
// A single reusable call vehicle. It is absent from gameplay until requested.
const shuttle={kind:'Bus',bus:true,x:0,y:-500,z:0,r:3.26,h:2.3,angle:0,points:22,service:true,dormant:true}
const buses=prefabs.get('Bus')
buses.push(shuttle);items.push(shuttle)
for(let [kind,list] of prefabs){
 const animated=!!list[0].path||kind==='Bus'||kind==='Bike'
 const mesh=new T.InstancedMesh(template(kind),animated?movingMat:solid,list.length);mesh.frustumCulled=false;mesh.castShadow=mesh.receiveShadow=true;mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);mesh.count=0
 if(animated)mesh.geometry.setAttribute('stride',new T.InstancedBufferAttribute(new Float32Array(list.length),1))
 mesh.castShadow=false
 scene.add(mesh);list.mesh=mesh
}

const updateMoving=api.lite?Object.assign(()=>{},{invalidate(){}}):movingShadow(scene,renderer,roadMaterial,player,prefabs,touch)
const updateGrass=touch?null:meadow(scene,floors)
const updateFoliage=createFoliage({scene,trees,items,rand})
const drawRails=api.districtRails(scene,items,railRuns)
const sim=physics({items,dynamic,tiles,inside,height,follow,isLake:updateWater.isLake,stream:true})
let ride=null,meowAt=-100,dragAt=-100,rideMessage=0
let called=null
const notify=api.notices()
function setCombatUi(active){
 document.body.classList.toggle('combat-active',active)
 modeButtons.forEach((a,j)=>{
  a.disabled=active;a.setAttribute('aria-pressed',String(!active&&choice===j))
 })
 for(const id of ['home','view','photo','openMap']){const el=$(id);if(el){el.disabled=active;if(id!=='openMap')el.hidden=active}}
 if($('combatTip'))$('combatTip').hidden=!active
 if(!active){
  $('moveHelp').hidden=false;$('driveHelp').hidden=true;$('leapHelp').hidden=false
  $('navExtraHelp').hidden=false;$('touchHelp').hidden=false
 }
 $('combatFireTouch').hidden=!(active&&touch)
}
const combatCamSm={x:0,y:0,z:0,init:false}
function placeCombatCamera(instant=false,dt=1/60){
 if(!combat||!combat.active)return
 const isP=combat.type==='plane'
 yaw=combat.heading
 const planePitch=isP?(combat.pitch||0):0
 // Level flight looks ~10 deg down (facades ahead in range); E-dive pitches camera down up to ~35 deg.
 const pit=isP?Math.max(-.08,Math.min(.62,.2-planePitch*1.05)):.13
 pitch=pit
 const dBack=isP?22:12,hBack=isP?6.5:4.2
 const aim=combat.aimPoint()
 const fx=Math.sin(yaw)*Math.cos(pit),fy=-Math.sin(pit),fz=-Math.cos(yaw)*Math.cos(pit)
 const tx=aim.x-fx*dBack,tz=aim.z-fz*dBack
 const ty=Math.max(aim.y+hBack,height(tx,tz)+1.2)
 if(isP||instant||!combatCamSm.init||Math.hypot(tx-combatCamSm.x,tz-combatCamSm.z)>8){
  combatCamSm.x=tx;combatCamSm.y=ty;combatCamSm.z=tz;combatCamSm.init=true
 }else{
  const a=1-Math.exp(-dt*18)
  combatCamSm.x+=(tx-combatCamSm.x)*a
  combatCamSm.y+=(ty-combatCamSm.y)*a
  combatCamSm.z+=(tz-combatCamSm.z)*a
 }
 camera.position.set(combatCamSm.x,combatCamSm.y,combatCamSm.z)
 camera.lookAt(camera.position.x+fx*100,camera.position.y+fy*100,camera.position.z+fz*100)
 camera.updateMatrixWorld()
}
const combat=api.combatSystem({scene,player,height,inside,isLake:updateWater.isLake,waterLevelAt:updateWater.waterLevelAt,camera,items,notify,sim,animateItem,onDirty:()=>{dirty=true},
 zones:api.combatZones||null,
  syncCameraPose(force=true){
  if(!combat.active)return
  if(force){pitch=combat.type==='plane'?.2:.13;dist=combat.type==='plane'?23:13;view.zoom=1}
  placeCombatCamera(true)
 },
 beforeEnter(type,quiet=false){
  if(choice===2){notify('奶嘴模式下不能进入战斗，请先切换到奶娃或猫咪');return false}
  if(!$('loading').hidden)return false
  if($('atlas').open){notify('请先关闭校园地图');return false}
  if(studio&&studio.active){notify('请先退出拍照模式');return false}
  if(!$('studio').hidden){notify('请先退出拍照模式');return false}
  if(quiet)return true
  if(over)toggle()
  if(ride&&!leave(true)){notify('请先下车');return false}
  resetKeys();resetMotion();return true
 },
 land:p=>{
  if(sim.settle(p))return true
  const g=local(0,-39)
  p.set(g[0],height(g[0],g[1])+.025,g[1])
  sim.settle(p);return true
 },
 onModeChange:active=>setCombatUi(active),
 onEnter(){syncCombatCamera(true)},
 onVehicleChange(type){syncCombatCamera(true,type)},
 onExit(heading){
  resetKeys();resetMotion()
  yaw=heading;pitch=choice===1?.17:.16;dist=choice===1?4.45:(camera.aspect<1?9.4:8.35);view.zoom=1
  player.rotation.y=Math.PI-heading
  actor.visible=choice===0&&!ride;cat.visible=choice===1;mouth.visible=choice===2
  player.rotation.set(0,Math.PI-heading,0)
  $('hud').hidden=choice!==2;$('gain').hidden=choice!==2
  shadowPos.x=1e4;updateMoving.invalidate();dirty=true
 }
})
api.combat=combat
function syncCombatCamera(force,type){
 type=type||combat.type
 if(force){yaw=combat.heading;view.zoom=1;dist=type==='plane'?23:13}
 pitch=type==='plane'?.075:.13
 combatCamSm.init=false;dirty=true;shadowPos.x=1e4
}
api.combatDebug=()=>Object.defineProperties({
 choice,over,ride:!!ride,rideKind:ride?ride.kind:null,leap:!!leap,
 studioActive:studio.active,atlasOpen:$('atlas').open,viewPressed:$('view').getAttribute('aria-pressed'),
 yaw,pitch,dist,zoom:view.zoom,
 cameraPos:camera.position.toArray(),camDir:camera.getWorldDirection(new V()).toArray(),
 playerRotY:player.rotation.y,playerPos:player.position.toArray(),playerGround:height(player.position.x,player.position.z),
 actorVisible:actor.visible,catVisible:cat.visible,mouthVisible:mouth.visible,
 disabled:{home:$('home').disabled,view:$('view').disabled,photo:$('photo').disabled,openMap:$('openMap').disabled,modes:modeButtons.map(a=>a.disabled)},
 keysDown:Object.keys(keys).filter(k=>keys[k]),destroyedCombat:combat.destroyed
},{scene:{value:scene,enumerable:false},camera:{value:camera,enumerable:false},renderer:{value:renderer,enumerable:false}})
api.debugKeys=()=>keys
api.itemSummary=()=>{
 const map={}
 for(const a of items){
  const k=a.kind||'(none)'
  if(!map[k])map[k]={kind:k,total:0,section:0,mesh:0,parts:0,prop:0,walker:0,path:0,dormant:0,virtual:0,other:0,sampleR:[],sampleH:[]}
  const m=map[k];m.total++
  if(a.section)m.section++
  else if(a.mesh)m.mesh++
  else if(a.parts)m.parts++
  else if(a.prop)m.prop++
  else if(a.walker)m.walker++
  else if(a.path)m.path++
  else m.other++
  if(a.dormant)m.dormant++
  if(a.virtual)m.virtual++
  if(m.sampleR.length<5){m.sampleR.push(+(a.r||0).toFixed(1));m.sampleH.push(+(a.h||0).toFixed(1))}
 }
 return Object.values(map).sort((a,b)=>b.total-a.total)
}
api.placeOnGround=(x,z)=>{const ok=place(x,z);sim.settle(player.position);dirty=true;return ok}
api.obstacleAt=(x,z,heading=0)=>{
 const gy=height(x,z),w=1.12,l=2.25,a=Math.PI-heading
 const box={kind:'player',x,y:gy+.05,z,w,l,h:2.2,ext:Math.hypot(w,l),s:Math.sin(a),c:Math.cos(a),bus:true}
 const hit=sim.obstacle(box,null,false,0)
 return hit?{kind:hit.kind||'wall',section:!!hit.section,gone:!!hit.gone,x:hit.x,z:hit.z}:null
}
api.trafficDebug=()=>{
 const out=[]
 for(const a of dynamic){
  if(a.dormant||a.gone||!a.path)continue
  out.push({kind:a.kind,x:+a.x.toFixed(2),z:+a.z.toFixed(2),angle:+a.angle.toFixed(3),walker:!!a.walker,bus:!!a.bus,pace:a.pace??1,virtual:!!a.virtual,ghost:a.ghost||0,waitT:+(a.waitT||0).toFixed(2)})
 }
 return out
}
api.debugStepTraffic=(dt,n=1)=>{
 const p=player.position,ghosting=combat.active&&combat.type==='tank'
 for(let i=0;i<n;i++)sim.traffic(dt,p,ghosting)
 dirty=true
 return true
}
api.nearbyItems=(x,z,r=60,limit=200)=>{
 const out=[]
 for(const a of items){
  if(a.section||a.mesh||a.dormant||a.virtual||a.walker||a.path)continue
  if(Math.hypot(a.x-x,a.z-z)>r)continue
  out.push({kind:a.kind,x:a.x,y:a.y,z:a.z,r:a.r||0,h:a.h||1,gone:!!a.gone,fall:!!a.fall})
 }
 out.sort((p,q)=>Math.hypot(p.x-x,p.z-z)-Math.hypot(q.x-x,q.z-z))
 return out.slice(0,limit)
}
const hunt=api.catHunt({scene,cat,sim,height,player,notify})
const contacts=new T.InstancedMesh(new T.PlaneGeometry(2,2).rotateX(-Math.PI/2),new T.ShaderMaterial({
 transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-1,polygonOffsetUnits:-1,
 vertexShader:'varying vec2 xy;void main(){xy=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*instanceMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec2 xy;void main(){float v=1.-smoothstep(.24,1.,length(xy));gl_FragColor=vec4(.02,.035,.065,.46*v);}'
}),1024)
contacts.frustumCulled=false;contacts.userData.noReflection=true;scene.add(contacts)
function contact(x,y,z,angle,w,d,slope=0){
 if(contacts.count>=1024)return
 tmp.position.set(x,y+.046,z);tmp.rotation.set(-slope,angle,0,'YXZ');tmp.scale.set(w,1,d);tmp.updateMatrix()
 contacts.setMatrixAt(contacts.count++,tmp.matrix)
}
let choice=0,score=0,level=0,gulp=0,radius=1.37,clock=0,pulse=0,feedback=0,wasCombat=false
const limits=[0,10,30,65,130,245,430,700,1100,1700,2600,4000,6200],radii=[1.37,1.86,2.55,3.65,5.2,7.6,11,16,23,34,49,72,116]
const sparkGeo=new T.OctahedronGeometry(1),sparks=new T.InstancedMesh(sparkGeo,new T.MeshBasicMaterial({color:0xffe35c}),18)
sparks.frustumCulled=false;sparks.visible=false;scene.add(sparks)

const effects=new Set(),shift=new T.Matrix4(),current=new T.Matrix4()
function updateScore(){
 let max=limits[level+1]
 $('score').textContent=score.toLocaleString('zh-CN')
 $('level').textContent='Lv. '+(level+1)
 $('bar').style.width=(max?100*(score-limits[level])/(max-limits[level]):100)+'%'
 $('next').textContent=max?'下一级 '+max:'已达最高等级'
}
function reward(item){
 if(choice===2&&item.mesh&&(item.section||item.h>7&&item.r>=7))sounds.laugh()
 score+=item.points
 const old=level
 while(score>=limits[level+1])level++
 const up=old!==level
 if(up||feedback<=.6)feedback=up?1.25:.6
 if(up){pulse=1;shadowPos.x=1e4}
 if(up||feedback<=.6)$('gain').textContent=up?'升级！  Lv. '+(level+1):'+'+item.points
 updateScore()
}
function animateItem(a,f){
 if(a.mesh){
  a.mesh.position.set(a.x,a.y-a.drop,a.z)
  a.mesh.renderOrder=a.fall?3:0
  a.mesh.rotation.set(a.tilt*(a.axisZ??1),0,-a.tilt*(a.axisX??-.42));a.mesh.scale.setScalar(f)
  a.mesh.userData.gone=a.gone
 }else if(a.parts){
  tmp.position.set(a.x,a.y-a.drop,a.z);tmp.rotation.set(a.tilt,0,a.tilt*.42);tmp.scale.setScalar(f);tmp.updateMatrix()
  shift.makeTranslation(-a.x,-a.y,-a.z);current.multiplyMatrices(tmp.matrix,shift)
  for(let {o,i,m} of a.parts){shift.multiplyMatrices(current,m);o.setMatrixAt(i,shift);o.instanceMatrix.needsUpdate=true}
 }
}
function restart(){
 called=null;combat.exit();combat.reset();leave(true);sim.reset();sounds.stop();suspended.clear()
 for(let a of items)if(a.gone||a.fall){
  Object.assign(a,{gone:false,fall:false,tilt:0,drop:0,shrink:1});animateItem(a,1)
 }
 effects.clear();score=level=pulse=feedback=gulp=0;radius=radii[0];clock=0;$('gain').style.opacity=0;updateScore();shadowPos.x=1e4;dirty=true
}
function simulate(dt){
 const p=player.position
 clock+=dt
 sim.traffic(dt,p,combat.active&&combat.type==='tank')
 if(!studio.active)hunt.update(dt,choice===1&&!over&&!combat.active,clock)
 if(choice===2&&!over&&!combat.active){
  radius+=(radii[level]-radius)*(1-Math.exp(-dt*3.2))
  pulse=Math.max(0,pulse-dt*1.6);gulp=Math.max(0,gulp-dt*3.3);feedback=Math.max(0,feedback-dt)
  $('gain').style.opacity=Math.min(1,feedback*4);$('gain').style.transform='translate(-50%,'+(feedback*18-20)+'px)'
  for(let a of items){
   if(a.dormant||a.virtual||a.gone||a.fall||Math.abs(a.x-p.x)>radius*1.4||Math.abs(a.z-p.z)>radius*1.4)continue
   const d=Math.hypot(a.x-p.x,a.z-p.z)
   // A body loses support only when its centre is over the opening and its footprint fits.
   if(a.r>radius*.94||d>radius*.93-Math.min(a.r*.16,.45))continue
   Object.assign(a,{fall:true,tilt:0,drop:0,time:0,sign:a.x>p.x?1:-1,shrink:1})
   a.axisX=d>.1?(p.x-a.x)/d:.3;a.axisZ=d>.1?(p.z-a.z)/d:.954
   // Stagger adjoining sections, even when one large bite reaches both wings.
   if(a.section)a.time=-.67*d/radius-.105*Math.abs(Math.sin(a.x*.38+a.z))
   const floor=height(a.x,a.z);a.ground=floor> -60?floor:p.y;effects.add(a);gulp=1
  }
  const bounce=Math.sin(pulse*Math.PI)*.21,chew=Math.sin(gulp*Math.PI)*.11
  mouth.scale.set(radius*(1+bounce+chew),radius*(1+bounce),radius*(1+bounce-chew+.036*Math.sin(clock*3)))
  mouth.position.y=.056+radius*.014
 }
 sparks.visible=pulse>0&&choice===2&&!over&&!combat.active
 if(sparks.visible){
  for(let i=0;i<sparks.count;i++){
   const a=i*2.4,r=radius*(2.25-pulse)
   tmp.position.set(p.x+Math.cos(a)*r,p.y+radius*(.24+Math.sin(pulse*Math.PI)*.7),p.z+Math.sin(a)*r);tmp.rotation.set(a,pulse*5,a)
   tmp.scale.set(radius*.066*pulse,radius*.2*pulse,radius*.066*pulse);tmp.updateMatrix();sparks.setMatrixAt(i,tmp.matrix)
  }
  sparks.instanceMatrix.needsUpdate=true
 }
 for(let a of effects){
  if(over)continue
  const duration=a.section?1.85:a.mesh&&a.h>5?1.55:.72+Math.min(.64,a.r*.084)
  a.time+=dt
  if(a.time<0)continue
  const t=Math.min(1,a.time/duration)
  // Freeze X/Z on contact. All sinking is relative to the original support plane.
  const sink=t*t
  a.shrink=1-(a.section?.16:.25)*sink
  a.drop=(Math.max(0,a.y-a.ground)+a.h+1.15)*sink
  a.tilt=a.mesh?(.023*t+.075*sink):a.sign*sink*.34
  if(t>=1){
   a.gone=true;a.fall=false;effects.delete(a);a.shrink=0
   reward(a);shadowPos.x=1e4
  }
  animateItem(a,a.shrink)
 }
 contacts.count=0
 if(!over&&choice!==2&&!ride&&!combat.active)contact(p.x,p.y,p.z,player.rotation.y,choice===0?.91:.37,choice===0?.74:.65)
 for(let list of prefabs.values()){
  let mesh=list.mesh;mesh.count=0
  if(over)continue
  for(let a of list){
   if(!sim.visible(a))continue
   const range=choice===2?Math.max(205,15*radius):a.road&&!a.parked?219:305
   const fade=a.fall?1:clamp((range-Math.hypot(a.x-p.x,a.z-p.z))/(range*.16),0,1)
   if(!fade)continue
   if(!a.fall&&Math.hypot(a.x-p.x,a.z-p.z)<85&&(a.walker||a.bus||a.road||a.bike)){
    contact(a.x,a.y,a.z,a.angle,a.walker?.42:a.w*1.36,a.walker?.39:a.l*1.32,a.slope)
   }
   let bob=a.walker?Math.abs(Math.sin(a.stride))*.028:0
   tmp.position.set(a.x,a.y+bob-(a.drop||0),a.z)
   tmp.rotation.set(a.tilt||(a.walker?0:-(a.slope||0)),a.angle,a.walker?Math.sin(a.stride)*.034:a.sway||0,'YXZ')
   if(mesh.geometry.attributes.stride)mesh.geometry.attributes.stride.setX(mesh.count,a.stride||0)
   tmp.scale.setScalar((a.shrink??1)*fade);tmp.updateMatrix();mesh.setMatrixAt(mesh.count++,tmp.matrix)
  }
  mesh.instanceMatrix.needsUpdate=true;if(mesh.geometry.attributes.stride)mesh.geometry.attributes.stride.needsUpdate=true
 }
 contacts.instanceMatrix.needsUpdate=true
}

const box=new T.Box3().setFromObject(avatar,true),size=1.85/(box.max.y-box.min.y)
avatar.scale.multiplyScalar(size);avatar.position.y=-box.min.y*size
const updateCharacters=attachCharacters(avatar,cat)
progress(85,'正在还原新校门双塔')
const updateZones=await createZones({scene,tiles,mat,unpack,data,sampleMat:api.sampleMaterial(applySurface.maps),spawn:new V(...[local(0,-39)[0],-9,local(0,-39)[1]])})
if(combat&&combat.refreshFineZones)combat.refreshFineZones()
let lift=0,yaw,pitch,dist,over=false,dirty=true,step=0,last=0,shadowPos=new V(1e4,0,0),keys={},pan=new V(),saved
// An uninterrupted movement key combination keeps a fixed world bearing while
// the camera catches up. Otherwise holding A/D would steer in a perpetual circle.
const view={turn:0,tilt:0,zoom:1,manual:false,input:null,bearing:0}
const arc=d=>Math.atan2(Math.sin(d),Math.cos(d))
let leap=null
function resetMotion(){
 if(leap){actor.position.y=cat.position.y=0;leap=null}
 Object.assign(view,{turn:0,tilt:0,zoom:1,manual:false,input:null})
 dragAt=-100
}
function takeOff(){
 if(leap||ride||over||choice===2||combat.active||$('atlas').open||!$('loading').hidden)return
 const pounce=choice===1
 leap={pounce,time:0,duration:pounce?.49:.66,height:pounce?.77:1.23,
  angle:player.rotation.y,arc:0,land:0,blocked:false}
}
function advanceLeap(dt){
 const a=leap
 const before=Math.min(1,a.time/a.duration)
 a.time+=dt
 const t=Math.min(1,a.time/a.duration)
 a.arc=4*t*(1-t)
 a.land=Math.sin(Math.PI*clamp((a.time-a.duration)/.13,0,1))
 // Only the visible character leaves the ground. Keep the collision footprint,
 // terrain height and contact shadow on the existing walkable surface.
 if(a.pounce&&!a.blocked&&t>before){
  const d=3.6*(t-before)*(1.24-.24*(t+before))
  const p=player.position,x=p.x,z=p.z,dx=d*Math.sin(a.angle),dz=d*Math.cos(a.angle)
  if(!walk(dx,dz)||Math.hypot(p.x-x-dx,p.z-z-dz)>.001)a.blocked=true
 }
 const root=a.pounce?cat:actor
 root.position.y=a.height*a.arc
 if(a.time>=a.duration+.13){root.position.y=0;leap=null}
}
function resize(){camera.aspect=innerWidth/innerHeight;camera.fov=camera.aspect<1?68:53;camera.updateProjectionMatrix();renderer.setPixelRatio(Math.min(devicePixelRatio,api.lite?1:touch?1.15:1.6,Math.sqrt((api.lite?950000:3200000)/(innerWidth*innerHeight))));renderer.setSize(innerWidth,innerHeight);dirty=true}
window.onresize=resize;resize()
// X/Z coordinates in the game. Air walls remain even after eating the fence.
function inside(x,z){
 let within=false
 for(let i=0,j=boundary.length-1;i<boundary.length;j=i++){
  const [a,b]=boundary[i],[c,d]=boundary[j]
  if((b>z)!=(d>z)&&x<(c-a)*(z-b)/(d-b)+a)within=!within
 }
 return within
}
function advance(dx,dz){
 const p=player.position,n=Math.max(1,Math.ceil(Math.hypot(dx,dz)/.9))
 let moved=false
 for(let k=0;k<n;k++){
  const x=p.x+dx/n,z=p.z+dz/n
  if(!inside(x,z)){
   if(dx&&inside(x,p.z)){p.x=x;moved=true}
   else if(dz&&inside(p.x,z)){p.z=z;moved=true}
   else break
  }else{p.x=x;p.z=z;moved=true}
 }
 return moved
}
function walk(dx,dz){
 if(choice!==2)return sim.step(player.position,dx,dz)
 const {x,z}=player.position
 if(advance(dx,dz)&&place(player.position.x,player.position.z))return true
 player.position.x=x;player.position.z=z;return false
}
function place(x,z){if(!inside(x,z))return false;const h=height(x,z);if(h< -60||choice!==2&&updateWater.isLake(x,z,h))return false;player.position.set(x,h+.025,z);dirty=true;return true}
function mode(v){over=v;$("tip").hidden=!v;$('view').setAttribute('aria-pressed',v);$('view').querySelector('.label').textContent=v?'漫游':'俯瞰';scene.fog.density=v?.00021:.0022;sun.castShadow=!v;shadowPos.x=1e4;dirty=true}
function leave(forced=false){
 if(!ride)return true
 if(!sim.exit(player.position,forced)){
  rideMessage=clock+1.7;return false
 }
 resetMotion();ride=null;actor.visible=true;actor.position.set(0,0,0);actor.rotation.set(0,0,0)
 pitch=.11;dist=8.5;dirty=true;rideMessage=0
 return true
}
function interact(){
 if(over||choice!==0||combat.active)return
 if(ride){leave();return}
 const a=sim.nearest(player.position)
 if(!a)return
 resetMotion();called=null;sim.enter(a);ride=a
 player.position.set(a.x,a.y,a.z);player.rotation.y=a.angle;yaw=Math.PI-a.angle
 pitch=a.bike?.14:.235;dist=a.bike?6.4:12
 actor.visible=a.bike;actor.position.set(0,a.bike?.44:0,a.bike?-.11:0)
 dirty=true
}
$('leap').onclick=takeOff
$('interact').onclick=interact
$('laugh').onclick=()=>{if(choice===0&&!over&&!ride)sounds.voice()}
$('meow').onclick=()=>{if(choice===1&&!over){meowAt=clock;sounds.meow()}}
function actions(){
 $('openMap').disabled=combat.active
 $('view').disabled=combat.active
 $('photo').disabled=combat.active
 $('home').disabled=combat.active
 modeButtons?.forEach(a=>{if(a.disabled!==combat.active)a.disabled=combat.active})
 if(combat.active){
  modeButtons?.forEach(a=>a.setAttribute('aria-pressed','false'))
  $('leap').hidden=true;$('laugh').hidden=true;$('meow').hidden=true;$('interact').hidden=true;$('brake').hidden=true
  $('moveHelp').hidden=true;$('driveHelp').hidden=true;$('leapHelp').hidden=true;$('navExtraHelp').hidden=true
  $('touchHelp').hidden=true
  $('combatTip').hidden=false
  $('combatFireTouch').hidden=!touch
  return
 }
 $('combatTip').hidden=true
 $('touchHelp').hidden=false
 $('navExtraHelp').hidden=false
 modeButtons?.forEach((a,j)=>a.setAttribute('aria-pressed',String(choice===j)))
 $('combatFireTouch').hidden=true
 const target=!over&&(ride||sim.nearest(player.position))
 const canLeap=!ride&&!over&&choice!==2
 $('leap').hidden=!touch||!canLeap
 $('leapHelp').hidden=!canLeap
 $('laugh').hidden=over||choice!==0||!!ride
 $('meow').hidden=over||choice!==1
 $('interact').hidden=!target
 $('brake').hidden=!ride||over
 if(target){
  const label=ride?(clock<rideMessage?'请移到空旷处':(ride.bike?'下单车':'下校车')):(target.bike?'骑单车':'上校车')
  if($('actionLabel').textContent!==label)$('actionLabel').textContent=label
 }
 $('moveHelp').hidden=!!ride&&!over;$('driveHelp').hidden=!ride||over
}
// Roaming always shows the intact campus. Keep the previous round so it
// can be resumed without leaving gaps or falling pieces in the scenic view.
const suspended=new Map()
function switchWorld(from,to){
 if(from===2&&to!==2){
  for(const a of items)if(a.gone||a.fall){
   suspended.set(a,{...(a.fall?{x:a.x,y:a.y,z:a.z,angle:a.angle}:{}),gone:a.gone,fall:a.fall,tilt:a.tilt,drop:a.drop,shrink:a.shrink})
   Object.assign(a,{gone:false,fall:false,tilt:0,drop:0,shrink:1})
   animateItem(a,1)
  }
  effects.clear()
 }else if(to===2&&from!==2){
  for(const [a,state] of suspended){
   Object.assign(a,state)
   if(a.fall)effects.add(a)
   animateItem(a,a.shrink)
  }
  suspended.clear()
 }
 shadowPos.x=1e4
}
function choose(i){
 if(combat.active){notify('战斗中请先按 B 退出战斗再切换模式');return}
 if(ride&&!leave())return
 lift=0
 if(i!==choice){called=null;sounds.stop();meowAt=-100;switchWorld(choice,i)}
 sim.mode(i)
 if(i!==2&&choice!==i&&!sim.settle(player.position)){
  place(...local(0,-39));sim.settle(player.position);yaw=.768;player.rotation.y=Math.PI-yaw
 }
 if(over)toggle()
 resetMotion()
 choice=i
 $('leap').textContent=i===1?'前扑':'跳跃'
 $('leapHelp').textContent=i===1?'空格前扑':'空格跳跃'
 actor.visible=i===0;cat.visible=i===1;mouth.visible=i===2
 pitch=[.16,.17,1.165][i];dist=[camera.aspect<1?9.4:8.35,4.45,18][i]
 $('hud').hidden=i!==2;$('gain').hidden=i!==2
  modeButtons.forEach((a,j)=>a.setAttribute('aria-pressed',String(i===j)))
 updateScore();dirty=true
}
const modeButtons=[...document.querySelectorAll('#modes button:not(#combatButton)')]
modeButtons.forEach((a,i)=>a.onclick=()=>choose(i))
$('reset').onclick=()=>{restart();home()}
function home(){
 if(combat.active){combat.exit();resetKeys()}
 called=null;leave(true);if(over)toggle();yaw=.768;choose(choice);place(...local(0,-39));sim.settle(player.position);player.rotation.y=Math.PI-yaw;resetMotion();dirty=true
}
function toggle(){if(combat.active){notify('战斗中不能切换俯瞰，请先退出战斗');return}resetMotion();if(!over){saved=[yaw,pitch,dist];mode(true);yaw=0;pitch=1.19;dist=innerWidth<innerHeight?1700:1400;pan.set(-30,0,0)}
else{mode(false);[yaw,pitch,dist]=saved}}
home();$('home').onclick=home;$('view').onclick=toggle
$('full').onclick=()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen()
document.onfullscreenchange=()=>{$('full').textContent=document.fullscreenElement?'退出全屏':'全屏'}
// Read back exactly one rendered frame. The UI lives outside the canvas.
let takingPhoto=false
const studio=api.photoStudio({scene,canvas,camera,player,actor,cat,mouth,keys,resetKeys,
 mode:()=>choice,ride:()=>ride,choose,takeOff,savePhoto,height,touch,prefabs,
 enter(){const overview=over;if(over)toggle();return overview},
 refresh(){dirty=true;lift=0;updateMoving.invalidate()}
})
function savePhoto(){
 if(takingPhoto||!$('loading').hidden)return
 takingPhoto=true
 const filename='漫游玉师-'+$('loc').textContent+'-'+Date.now()+'.png'
 try{
  if(studio.active){studio.update(0);sky.position.copy(camera.position)}
  paint()
  canvas.toBlob(blob=>{
   takingPhoto=false
   if(!blob){studio.status('保存失败，请重试');return}
   const link=document.createElement('a')
   link.href=URL.createObjectURL(blob)
   link.download=filename
   link.click()
   if(studio.active)studio.status('照片已生成 · PNG')
   setTimeout(()=>URL.revokeObjectURL(link.href),60000)
  },'image/png')
 }catch(e){takingPhoto=false;studio.status('保存失败，请重试');console.warn(e)}
}
// Keep a read-only input focused while playing. Video-speed extensions such as
// Global Speed ignore their A/S/D/W/Q/G/R/X/Z page hotkeys when an editable
// element owns focus; otherwise they stopImmediatePropagation() in window
// capture and the game never sees WASD. Read-only + inputmode=none avoids IME
// composition and mobile keyboards, while keys still bubble to window listeners.
const keySink=touch?null:document.createElement('input')
if(keySink){
 keySink.id='keySink';keySink.type='text';keySink.readOnly=true;keySink.tabIndex=-1
 keySink.autocomplete='off';keySink.spellcheck=false
 keySink.setAttribute('aria-hidden','true');keySink.setAttribute('inputmode','none')
 keySink.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;padding:0;margin:0;border:0;opacity:0;background:transparent;color:transparent;caret-color:transparent;pointer-events:none;z-index:-1'
 document.body.append(keySink)
}
function editorNode(el){
 return !!el&&el!==keySink&&(el instanceof HTMLInputElement||el instanceof HTMLTextAreaElement||el instanceof HTMLSelectElement||el.isContentEditable)
}
function focusGame(){
 const el=keySink||canvas
 if(document.activeElement!==el)el.focus({preventScroll:true})
}
if(keySink){
 focusGame()
 // Clicking any non-editable game control gives keyboard control back to the
 // sink; real inputs (photo-renaming field) and selects keep their own focus.
 document.addEventListener('click',e=>{
  const t=e.target instanceof Element?e.target:null
  if(t&&t.closest('input,textarea,select,[contenteditable]'))return
  focusGame()
 },false)
 document.addEventListener('change',e=>{if(e.target instanceof HTMLSelectElement)setTimeout(focusGame,0)},true)
 window.addEventListener('focus',()=>{if(!editorNode(document.activeElement))focusGame()})
}
// Use physical keys for movement, even if a Chinese IME reports key=Process.
function inputKey(e){
 if(/^Key[A-Z]$/.test(e.code))return e.code[3].toLowerCase()
 if(/^(Digit|Numpad)[123]$/.test(e.code))return e.code.at(-1)
 if(e.code==='ShiftLeft'||e.code==='ShiftRight')return 'shift'
 if(e.code==='Space')return ' '
 return (e.code?.startsWith('Arrow')?e.code:e.key||'').toLowerCase()
}
function resetKeys(){
 for(const k of Object.keys(keys))delete keys[k]
 drivingPointer=null;fingers.clear()
}
window.addEventListener('keydown',e=>{
 if(e.ctrlKey||e.metaKey||e.altKey||!$('loading').hidden)return
 const active=document.activeElement
 if(keySink&&active!==keySink&&(active===document.body||active===document.documentElement||active===canvas||!active))focusGame()
 const k=inputKey(e)
 if(combat.active){
  if(studio.key(e,k))return
  if(['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright',' ','shift'].includes(k)){
   e.preventDefault();keys[k]=true
  }
  if(combat.handleKey(e,k))return
  e.preventDefault();return
 }
 if(combat.handleKey(e,k))return
 if(studio.key(e,k))return
 if(k==='f'){e.preventDefault();if(!e.repeat)studio.open();return}
 if(k==='g'){e.preventDefault();if(!e.repeat)mapUI?.show();return}
 if($('atlas').open)return
 if(k==='x'&&!e.repeat&&!studio.active){e.preventDefault();combat.reset(false);return}
 if(['w','a','s','d','q','e','arrowup','arrowdown','arrowleft','arrowright',' '].includes(k))e.preventDefault()
 keys[k]=true
 if(e.repeat)return
 if(k===' ')takeOff()
 if(k==='p')savePhoto()
 if(k==='e')interact()
 if(k==='m')$(choice===0?'laugh':'meow').click()
 if(k==='r')home()
 if(/^[123]$/.test(k))choose(Number(k)-1)
 if(k==='v')toggle()
},true)
window.addEventListener('keyup',e=>{keys[inputKey(e)]=false},true)
window.onblur=resetKeys
document.addEventListener('visibilitychange',()=>{resetKeys();if(keySink&&!document.hidden&&!editorNode(document.activeElement))focusGame()})
for(let el of document.querySelectorAll('#pad button,#brake')){el.onpointerdown=e=>{el.setPointerCapture(e.pointerId);keys[el.dataset.key]=true};el.onlostpointercapture=()=>keys[el.dataset.key]=false}
let fingers=new Map()
function zoom(d){view.zoom=clamp(dist*view.zoom*d,over?70:choice===1?2:choice===2?11:4,over?2050:48)/dist;dirty=true}
canvas.oncontextmenu=e=>e.preventDefault()
canvas.tabIndex=-1;canvas.style.outline='none'
canvas.onpointerdown=e=>{
 focusGame()
 canvas.setPointerCapture(e.pointerId)
 if(e.button===2&&e.pointerType==='mouse'){e.preventDefault();drivingPointer=e;return}
 fingers.set(e.pointerId,e)
}
canvas.onlostpointercapture=e=>{
 if(e.pointerId===drivingPointer?.pointerId)drivingPointer=null
 fingers.delete(e.pointerId)
}
canvas.onpointermove=e=>{
 if(e.pointerId===drivingPointer?.pointerId){drivingPointer=e;return}
 let prev=fingers.get(e.pointerId);if(!prev)return
 fingers.set(e.pointerId,e)
 if(fingers.size==2){let other=[...fingers.values()].find(p=>p!=e),gap=p=>Math.hypot(p.clientX-other.clientX,p.clientY-other.clientY)+1;zoom(gap(prev)/gap(e));return}
 view.turn-=(e.clientX-prev.clientX)*.005
 view.tilt=clamp(pitch+view.tilt+(e.clientY-prev.clientY)*.004,over?.25:choice===2?.8:-.065,over?1.56:choice===2?1.53:1.14)-pitch
 dragAt=clock;view.manual=true;view.input=null;dirty=true
}
canvas.onwheel=e=>zoom(Math.exp(clamp(e.deltaY,-200,200)*.0012))
let roads
function jump(x,z){
 if(!inside(x,z))return false
 roads??=roadData.filter(([a,b])=>inside(a,b))
 const cost=([a,b])=>(a-x)**2+(b-z)**2
 const near=roads.filter(r=>cost(r)<140*140).sort((a,b)=>cost(a)-cost(b))
 const old=player.position.clone()
 for(let j=0;j<Math.min(near.length,40);j++){
  const [a,b]=near[j]
  const y=height(a,b)
  if(y< -60||updateWater.isLake(a,b,y))continue
  player.position.set(a,y+.025,b)
  if(!sim.settle(player.position))continue
  if(over)toggle()
  if(ride)leave(true)
  resetMotion();called=null;lift=0
  if(Math.hypot(x-a,z-b)>1)yaw=Math.atan2(x-a,b-z)
  player.rotation.y=Math.PI-yaw
  shadowPos.x=1e4;dirty=true
  return true
 }
 player.position.copy(old)
 return false
}
canvas.ondblclick=e=>{
 if(!over)return
 const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(2*e.clientX/innerWidth-1,1-2*e.clientY/innerHeight),camera)
 const hit=ray.intersectObjects(floors,false)[0]
 if(hit)jump(hit.point.x,hit.point.z)
}
progress(92,'正在准备光照与导航')
try{await map.decode()}catch{throw Error('小地图读取失败，请检查网络后重新载入。')}
await new Promise(resolve=>requestAnimationFrame(resolve))
const ctx=$('radar').getContext('2d')
function callBus(){
 const p=player.position
 if(ride)return '下车后再呼叫校车吧'
 if(choice!==0)return '切换到奶娃模式即可呼叫校车'
 const nearby=buses.find(a=>!a.path&&sim.visible(a)&&Math.hypot(p.x-a.x,p.z-a.z)<10)
 const bus=nearby||sim.dispatch(p,shuttle,api.pickup)
 if(!bus)return '附近没有空闲车位，请靠近校园道路再试'
 if(over)toggle()
 called=bus
 const distance=Math.round(Math.hypot(p.x-bus.x,p.z-bus.z))
 if(distance>4){resetMotion();yaw=Math.atan2(bus.x-p.x,p.z-bus.z);player.rotation.y=Math.PI-yaw}
 notify('校车已在路边等你 · '+distance+' 米　靠近后'+(touch?'点上校车':'按 E 上车'))
 dirty=true
}
function mapBuses(){
 return buses.filter(a=>a!==ride&&!a.dormant&&!a.gone&&!a.fall).map(a=>({x:a.x,z:a.z,virtual:!!a.virtual,called:a===called}))
}
mapUI=atlas({map,points,player,boundary,resetKeys,jump,ride:()=>ride,buses:mapBuses,callBus,notify,mode:()=>choice})
const radarLandmarks=new Set(['新校门','图书馆','校牌石','新民楼','清源楼','孔子广场','东南门','读书广场','新田径场','旧田径场'])
function drawRadar(){
 let {x,z}=player.position,near=Infinity,name=''
 ctx.setTransform(1,0,0,1,210,210);ctx.clearRect(-210,-210,420,420);ctx.globalAlpha=.69;ctx.fillStyle='#cfecde';ctx.fillRect(-210,-210,420,420)
 const heading=Math.atan2(Math.sin(player.rotation.y),-Math.cos(player.rotation.y))
 const scale=over?.17:choice===2?Math.min(2.55,62/radius):1.85
 ctx.globalAlpha=.88;ctx.drawImage(map,(-1000-x)*scale,(-1000-z)*scale,2000*scale,2000*scale)
 ctx.globalAlpha=1;ctx.strokeStyle='#30757799';ctx.lineWidth=2.6;ctx.setLineDash([9,7]);ctx.beginPath()
 for(let [a,b] of boundary)ctx.lineTo((a-x)*scale,(b-z)*scale)
 ctx.closePath();ctx.stroke();ctx.setLineDash([])
 const nearby=[]
 for(const [label,a,b] of points){
  const d=Math.hypot(a-x,b-z)
  if(d<near){near=d;name=label}
  if(d*scale<45||d*scale>166)continue
  if((over||choice===2)&&!radarLandmarks.has(label))continue
  if(/栋|楼|门|馆|场|湖|园|院|公寓|桥|食府|阁|中心|站|校牌石/.test(label))
   nearby.push({label,u:(a-x)*scale,v:(b-z)*scale,d})
 }
 ctx.font='bold 26px "Microsoft YaHei",sans-serif';ctx.textAlign='center'
 const radarLabels=[],pins=[]
 if(choice===0&&!over)for(const b of buses){
  if(b===ride||!sim.visible(b))continue
  const u=(b.x-x)*scale,v=(b.z-z)*scale,d=Math.hypot(u,v)
  if(b===called&&d>3*scale){
   const k=clamp(d,62,174)/d
   pins.push([u*k,v*k,21,true])
  }else if(b!==called&&d<188&&d>36)pins.push([u,v,13,false])
 }
 for(const {label,u,v} of nearby.sort((a,b)=>a.d-b.d)){
  const text=label.replace('学生公寓 · ','').replace('（东南门旁）','').replace('玉林师范学院医院','校医院').split(' · 千喜鹤')[0].replace(' · ','')
  const half=ctx.measureText(text).width*.5+10
  if(Math.hypot(Math.abs(u)+half,Math.abs(v)+19)>(choice===1?165:199))continue
  if(Math.hypot(Math.max(0,Math.abs(u)-half),Math.max(0,Math.abs(v)-19))<34||Math.abs(u)<half+29&&v< -134)continue
  if(pins.some(([a,b,r])=>Math.abs(a-u)<half+r&&Math.abs(b-v)<20+r))continue
  if(radarLabels.some(([a,b,w])=>Math.abs(a-u)<w+half+5&&Math.abs(b-v)<42))continue
  radarLabels.push([u,v,half])
  ctx.fillStyle='#ffffffe0';ctx.beginPath();ctx.roundRect(u-half,v-19,2*half,38,19);ctx.fill()
  ctx.fillStyle=label.includes('门')?'#975711':'#215365';ctx.fillText(text,u,v+9)
  if(radarLabels.length===3)break
 }
 if(choice===2&&!over){
  for(let a of items){
   const X=(a.x-x)*scale,Z=(a.z-z)*scale
   if(a.virtual||a.dormant||a.gone||a.fall||a.r>.94*radius||X*X+Z*Z>32000||X*X+Z*Z<480)continue
   ctx.fillStyle=a.points>=10?'#e77515':'#078888';ctx.beginPath();ctx.arc(X,Z,a.points>=10?4:2.9,0,7);ctx.fill()
  }
 }
 ctx.save();ctx.translate(0,-184);ctx.fillStyle='#ffffffe0';ctx.beginPath();ctx.arc(0,0,24,0,7);ctx.fill();ctx.fillStyle='#264d64';ctx.font='bold 29px Arial';ctx.textAlign='center';ctx.fillText('N',0,10);ctx.restore()
 ctx.save();ctx.rotate(yaw)
 const cone=ctx.createRadialGradient(0,0,12,0,0,155);cone.addColorStop(0,'#16899f94');cone.addColorStop(1,'#16899f00');ctx.fillStyle=cone
 ctx.beginPath();ctx.moveTo(0,0);ctx.arc(0,0,155,-2.18,-.96);ctx.fill();ctx.restore()
 ctx.save();ctx.rotate(heading);ctx.beginPath();ctx.moveTo(0,-31);ctx.lineTo(23,23);ctx.lineTo(0,13);ctx.lineTo(-23,23);ctx.closePath()
 ctx.lineJoin='round';ctx.lineWidth=8;ctx.strokeStyle='#16232e';ctx.stroke();ctx.fillStyle='#ffda49';ctx.fill()
 ctx.restore()
 if(choice===1&&!over)hunt.guide(ctx)
 for(const pin of pins)api.busPin(ctx,...pin)
 if(called&&Math.hypot(called.x-x,called.z-z)>250)called=null
 $('loc').textContent=name+(near>75?'附近':'')
}
const clipParams=new T.Vector2()
const target=new T.WebGLRenderTarget(1,1,{samples:touch?0:4,depthTexture:new T.DepthTexture(1,1)})
const finalScene=new T.Scene(),flatCam=new T.OrthographicCamera(-1,1,1,-1,0,2)
const screen=new T.Vector2()
finalScene.add(new T.Mesh(new T.PlaneGeometry(2,2),new T.ShaderMaterial({
 uniforms:{tex:{value:target.texture},dep:{value:target.depthTexture},res:{value:screen},range:{value:clipParams}, focal:{value:camera.projectionMatrix.elements[5]}},
 vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`
 uniform sampler2D tex,dep;uniform vec2 res;varying vec2 v;
 uniform float focal;uniform vec2 range;float z(vec2 a){return range.x/(range.y-textureLod(dep,a,0.).x);}
 // Reconstruct the view-space position from the same resolved depth as the colour pass.
 vec3 vp(vec2 u){float d=z(u);return vec3((2.*u-1.)*vec2(res.x/res.y,1.)*d/focal,-d);}
 float softAO(vec2 uv,vec2 px,float d){
  if(d>90.)return 0.;
  vec3 p=vp(uv);
  vec3 r=vp(uv+vec2(px.x,0.))-p,l=p-vp(uv-vec2(px.x,0.));
  vec3 u=vp(uv+vec2(0.,px.y))-p,b=p-vp(uv-vec2(0.,px.y));
  vec3 normal=normalize(cross(abs(r.z)<abs(l.z)?r:l,abs(u.z)<abs(b.z)?u:b));
  float ao=0.;
  float radius=clamp(res.y*.36*focal/d,2.,34.);
  vec2 dir=vec2(.8,.6);
  for(int k=0;k<10;k++){
   float stride=1.+radius*(float(k)+.5)/10.;
   vec3 q=vp(uv+px*dir*stride)-p;
   float len=max(.001,length(q));
   ao+=max(0.,dot(q,normal)/len-.095)*(1.-smoothstep(.07,1.25,len));
   dir=mat2(-.737,.676,-.676,-.737)*dir;
  }
  return min(.27,ao*.069)*(1.-smoothstep(43.,86.,d));
 }
 void main(){
 vec2 px=1./res;float d=z(v);
 vec2 a=vec2(px.x,0.),b=vec2(0.,px.y);
 float delta=max(abs(z(v+a)+z(v-a)-2.*d),abs(z(v+b)+z(v-b)-2.*d))/d;
 float ink=smoothstep(.045,.24,delta)*(1.-smoothstep(105.,420.,d));
 vec3 c=pow(texture2D(tex,v).rgb,vec3(.45455));
 float l=dot(c,vec3(.26,.64,.10));
 c=mix(vec3(l),c,1.115);c=(c-.46)*1.045+.46;
 c+=vec3(-.022,.006,.055)*(1.-smoothstep(.18,.85,l));
 c=mix(c,vec3(.065,.105,.16),ink*.068);
 ${touch?'':'c*=1.-softAO(v,px,d);'}
 gl_FragColor=vec4(c,1.);
 }`
})))
function paint(){
 drawRails(studio.active?camera.position:player.position,over,choice===2,radius)
 daylight.value=clock
 renderer.getDrawingBufferSize(screen)
 const span=camera.position.distanceTo(player.position)
 camera.near=studio.active?.095:over?Math.max(.5,dist*.12):choice===2?Math.max(.4,span*.13):.33
 camera.far=6300
 camera.updateProjectionMatrix()
 finalScene.children[0].material.uniforms.focal.value=camera.projectionMatrix.elements[5]
 clipParams.set(camera.near*camera.far/(camera.far-camera.near),camera.far/(camera.far-camera.near))
 updateMoving(clock,player.position,over,choice)
 updateWater(clock,player.position,over,choice)
 target.setSize(screen.x,screen.y)
 const shakeOn=combat.beforePaint?combat.beforePaint(camera):false
 renderer.setRenderTarget(target);renderer.render(scene,camera);renderer.setRenderTarget(null);renderer.render(finalScene,flatCam)
 if(shakeOn)combat.afterPaint(camera)
}

// Use a single translucent version of obstructing scenery. Falling pieces stay opaque.
const sight=new T.Raycaster(),rayDir=new V(),faded=new Set()
// Lift the camera above low rails, leaving their shadows and collisions intact.
const rails=tiles.filter(o=>o.userData.protected)
function avoidRails(dt){
 if(over||choice===2){lift=0;return}
 const from=player.position.clone(),test=camera.position.clone()
 // A single ray can pass between the handrail and the base of a balustrade.
 // Sweep the lower body and the head together, then converge on a clear view.
 let extra=0
 const p=player.position,band=choice===1?[.09,.45,.82]:ride?.bus?[.43,1.45]:[.21,.86,1.35]
 for(let i=0;i<5;i++){
  let add=0
  for(const h of band){
   from.y=p.y+h
   const length=rayDir.subVectors(test,from).length()
   sight.set(from,rayDir.normalize());sight.far=length+.2
   const hit=sight.intersectObjects(rails,false)[0]
   if(hit)add=Math.max(add,.42*length/Math.max(.72,hit.distance))
  }
  if(!add)break
  extra=Math.min(extra+add,dist*1.65);test.y=camera.position.y+extra
 }
 lift=extra>lift?extra:lift+(extra-lift)*(1-Math.exp(-dt*8))
 camera.position.y+=lift
}
const blockers=items.filter(a=>a.mesh&&!a.district&&a.h>3)
function revealPlayer(dt){
 // In combat the camera follows the vehicle, not `player`; fading blockers there
 // leaves 8.5%-opacity ghost walls floating across the crosshair. Restore all and skip.
 if(combat.active){
  for(const a of faded){
   const m=a.mesh.material
   if(m&&m!==mat){a.mesh.material=mat;m.dispose()}
   a.mesh.userData.revealHidden=false
  }
  faded.clear()
  return
 }
 const eye=player.position.clone();eye.y+=choice===0?1.16:choice===1?.5:.3
 const span=rayDir.subVectors(eye,camera.position).length()
 sight.set(camera.position,rayDir.normalize());sight.far=span-.3
 const hits=new Set()
 if(!over&&!studio.active&&span<135){
  for(const a of blockers){
   if(a.gone||a.fall||!a.mesh.visible||choice===2)continue
   const box=a.mesh.geometry.boundingBox
   if(Math.abs(a.x-eye.x)>span+box.max.x||Math.abs(a.z-eye.z)>span+box.max.z)continue
   a.mesh.updateMatrixWorld()
   if(sight.intersectObject(a.mesh,false).length)hits.add(a)
  }
 }
 for(const a of hits)if(!faded.has(a)){
  const m=mat.clone();applySurface(m);m.transparent=true;m.depthWrite=false;m.side=T.FrontSide;m.forceSinglePass=true
  a.mesh.material=m;faded.add(a)
 }
 for(const a of faded){
  const m=a.mesh.material,obscures=hits.has(a)
  m.opacity+=((obscures?.085:1)-m.opacity)*(1-Math.exp(-dt*15))
  if(over||a.fall||a.gone||(!obscures&&m.opacity>.985)){
   a.mesh.material=mat;m.dispose();faded.delete(a)
  }
 }
}
function frame(now){
 if($('atlas').open||gl.isContextLost()){last=now;window.requestAnimationFrame(t=>frame(t));return}
 let dt=Math.min(.1,(now-last)/1000);last=now
 if(window.__combatFreezeFrame){dt=0;dirty=true}
  if(wasCombat&&!combat.active){actor.visible=choice===0&&!ride;cat.visible=choice===1;mouth.visible=choice===2;dirty=true}
  wasCombat=combat.active
 if(studio.active&&!studio.posing){
  // Freeze the simulation and the live pose while the camera is moving.
  studio.update(dt);sky.position.copy(camera.position)
  revealPlayer(dt)
  // Flying the camera away must restore the proxy of the zone left behind.
  for(const o of tiles){
   const b=o.boundingSphere||o.geometry.boundingSphere
   const d2=(b.center.x+o.position.x-camera.position.x)**2+(b.center.z+o.position.z-camera.position.z)**2
   o.visible=!o.userData.gone&&!o.userData.combatChunks&&(choice===2||d2<((api.lite&&!studio.active?540:970)+b.radius)**2)
  }
  if(updateZones(camera.position,false,choice))renderer.shadowMap.needsUpdate=true
  updateGrass?.(camera.position,clock,choice!==2)
  paint();dirty=false;window.requestAnimationFrame(t=>frame(t));return
 }
 let f=+(keys.w||keys.arrowup||0)-(keys.s||keys.arrowdown||0),r=+(keys.d||keys.arrowright||0)-(keys.a||keys.arrowleft||0)
 if(drivingPointer&&!over){
  const dx=drivingPointer.clientX-innerWidth/2,dz=innerHeight*.5-drivingPointer.clientY
  if(ride){f=dz>=0?1:-1;r=clamp(dx/(innerWidth*.32),-1,1)}
  else if(Math.hypot(dx,dz)>11){r=dx;f=dz}
 }
 const p=player.position
 const ease=1-Math.exp(-dt*23)
 if(!studio.active&&(view.turn||view.tilt||view.zoom!==1)){
  const turn=Math.abs(view.turn)<.0001?view.turn:view.turn*ease
  const tilt=Math.abs(view.tilt)<.0001?view.tilt:view.tilt*ease
  const target=dist*view.zoom
  yaw+=turn;pitch+=tilt;view.turn-=turn;view.tilt-=tilt
  dist=Math.abs(target-dist)<.001?target:dist+(target-dist)*ease
  view.zoom=target/dist;dirty=true
 }
 let moving=false
 const pouncing=!combat.active&&leap&&leap.pounce&&leap.time<leap.duration
 if(combat.setViewVisible)combat.setViewVisible(!over&&choice!==2)
 const combatState=combat.update(dt,keys)
 if(!combat.active&&leap)advanceLeap(dt)
 if(combat.active){
  moving=combatState.moving
  yaw=combat.heading
  const targetPitch=combat.type==='plane'?.2:.13
  pitch+=(targetPitch-pitch)*(1-Math.exp(-dt*8))
  actor.visible=cat.visible=mouth.visible=false
  dirty=true
 }else if(!over&&ride){
  sim.drive(p,dt,f,r,keys[' '])
  player.rotation.y=ride.angle
  actor.rotation.x=-(ride.slope||0)
  moving=Math.abs(ride.speed)>.3
 }else if((f||r)&&!pouncing){
  const direction=Math.atan2(r,f)
  if(studio.active)view.bearing=studio.yaw+direction
  else if(view.input!==direction||view.manual||drivingPointer||over||choice===2){
   view.bearing=(direction===0&&view.input!==null&&!view.manual&&!drivingPointer&&!over&&choice!==2)?Math.PI-player.rotation.y:yaw+direction
   view.input=direction
  }
  const speed=dt*(over?dist*.54:(keys.shift?2.1:1)*(choice===2?6+radius*1.05:choice===1?4.35:6))
  const dx=Math.sin(view.bearing)*speed,dz=-Math.cos(view.bearing)*speed
  if(over){pan.x=clamp(pan.x+dx,-900,850);pan.z=clamp(pan.z+dz,-800,800)}
  else if(walk(dx,dz)){
   moving=true
   player.rotation.y+=arc(Math.PI-view.bearing-player.rotation.y)*(1-Math.exp(-dt*21))
   step+=dt*(keys.shift?15:10)
  }
  dirty=true
 }else view.input=null
  if(!studio.active&&!over&&choice!==2&&!fingers.size&&!drivingPointer&&!combat.active){
  if((moving||pouncing)&&clock-dragAt>1.35)view.manual=false
  if(!view.manual){
   const d=arc(Math.PI-player.rotation.y-yaw)
   yaw+=clamp(d*(1-Math.exp(-dt*6)), -4.5*dt,4.5*dt)
  }
 }
  if(!combat.active&&combatState.animating)dirty=true
 const s=Math.sin(yaw),c=Math.cos(yaw)
 if(!over){
  simulate(dt);dirty=true
  updateCharacters(clock,step,moving&&!combat.active,choice,clock-meowAt,!!ride?.bike,(ride?.stride||0)*.34*1.7,combat.active?null:leap)
 }else if(dirty)simulate(0)
 if(dirty){
  let aim=over?pan:combat.active?combat.aimPoint():p.clone().add(new V(0,choice===2?.25:choice===1?Math.min(1.03,dist*.24)*hunt.size:Math.min(2.65,dist*.285),0))
  if(leap&&!combat.active)aim.y+=leap.arc*leap.height*.22
  camera.position.set(-s*Math.cos(pitch),Math.sin(pitch),c*Math.cos(pitch)).multiplyScalar(!over&&choice===2?Math.min(2040,(dist/18)*(18+10.2*(radius-1.37))/Math.min(1,Math.max(.54,camera.aspect*1.25))):!over&&choice===1&&!combat.active?dist*hunt.size:dist).add(aim)
  if(choice===2&&!over){scene.fog.density=.0022/(1+radius*.11)}else if(!over)scene.fog.density=.0022
  if(!over)camera.position.y=Math.max(camera.position.y,height(camera.position.x,camera.position.z)+.7)
  if(studio.active)studio.update(dt)
    else{avoidRails(dt);camera.lookAt(aim)}
  if(combat.active)placeCombatCamera(false,dt)
  if(combat.presentFrame)combat.presentFrame(camera,dt)
  sky.position.copy(camera.position)
  for(let o of tiles){
   const b=o.boundingSphere||o.geometry.boundingSphere
   const d2=(b.center.x+o.position.x-p.x)**2+(b.center.z+o.position.z-p.z)**2
   o.visible=!o.userData.gone&&!o.userData.combatChunks&&(over||choice===2||d2<((api.lite&&!studio.active?540:970)+b.radius)**2)
  }
  const combatShadowTick=(combat.active||combatState.animating)&&(Math.floor(clock*8)!==Math.floor((clock-dt)*8))
  if(!over&&(shadowPos.distanceTo(p)>15||combatShadowTick||effects.size&&Math.floor(clock*9)!==Math.floor((clock-dt)*9))){shadowPos.copy(p);sun.position.copy(p).add(new V(-90,105,-27));sun.target.position.copy(p);renderer.shadowMap.needsUpdate=true}
  revealPlayer(dt)
  if(updateZones(studio.active?camera.position:p,over,choice))renderer.shadowMap.needsUpdate=true
  updateFoliage(p,clock,over,choice,radius,ride)
  updateGrass?.(camera.position,clock,!over&&choice!==2)
  if(!studio.active){actions();drawRadar()}
  paint();dirty=false
 }
 requestAnimationFrame(frame)
}
frame(0);progress(100,'欢迎来到玉师');await new Promise(resolve=>requestAnimationFrame(resolve));$('loading').hidden=true
setTimeout(()=>applySurface.upgrade(),350)
}
start().catch(e=>{
 console.error(e)
 const part=e.target?.src
 const message=part?'贴图读取失败，请检查游戏资源是否完整。':String(e.message||'资源不可用。').slice(0,160)
 bootError('校园载入失败',message)
})
})(globalThis.Yushi,globalThis.THREE)
